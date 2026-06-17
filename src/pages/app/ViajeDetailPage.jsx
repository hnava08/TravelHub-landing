import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AnimatedDay, AnimatedEvent } from '../../components/app/AnimatedAppCard';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import AppIcon from '../../components/app/AppIcon';
import ItineraryDragBoard from '../../components/app/ItineraryDragBoard';
import TravelLegs from '../../components/app/TravelLegs';
import TravelMap from '../../components/app/TravelMap';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { usePlan } from '../../hooks/usePlan';
import {
  createEvento,
  deleteEvento,
  fetchAtractivos,
  fetchViaje,
  generateShareLink,
  inviteColaborador,
  removeColaborador,
  updateEvento,
} from '../../services/api';
import { isTripOwner, toDatetimeLocal } from '../../utils/appHelpers';
import { estimateTravelMinutes, getEventCoords } from '../../utils/geoMath';
import { downloadItineraryICS, downloadItineraryPDF } from '../../utils/itineraryExport';
import { readItineraryICSFile } from '../../utils/itineraryImport';
import { markersFromDay, markersFromViaje } from '../../utils/mapHelpers';
import { optimizeEventOrder } from '../../utils/routeOptimizer';

const emptyEvento = {
  id_dia: '',
  titulo: '',
  descripcion: '',
  fecha_hora: '',
  tipo_evento: 'visita',
  id_atractivo: '',
};

export default function ViajeDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useI18n();
  const { features } = usePlan();
  const [viaje, setViaje] = useState(null);
  const [atractivos, setAtractivos] = useState([]);
  const [form, setForm] = useState(emptyEvento);
  const [editingEventoId, setEditingEventoId] = useState(null);
  const [inviteForm, setInviteForm] = useState({ correo: '', rol: 'Editor' });
  const [mapDayId, setMapDayId] = useState('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [shareMsg, setShareMsg] = useState('');
  const importInputRef = useRef(null);

  const owner = viaje && isTripOwner(viaje, user?.id_usuario);

  const mapMarkers = useMemo(() => {
    if (mapDayId === 'all') return markersFromViaje(viaje);
    const dia = viaje?.dias?.find((d) => String(d.id_dia) === String(mapDayId));
    return dia ? markersFromDay(dia) : [];
  }, [viaje, mapDayId]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [viajeData, atractivosData] = await Promise.all([
          fetchViaje(id),
          fetchAtractivos(),
        ]);
        if (!active) return;
        setViaje(viajeData.viaje);
        setAtractivos(atractivosData.atractivos ?? []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const reloadViaje = async () => {
    const viajeData = await fetchViaje(id);
    setViaje(viajeData.viaje);
  };

  const resetEventoForm = () => {
    setForm(emptyEvento);
    setEditingEventoId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditEvento = (evento) => {
    setEditingEventoId(evento.id_evento);
    setForm({
      id_dia: String(evento.id_dia ?? ''),
      titulo: evento.titulo ?? '',
      descripcion: evento.descripcion ?? '',
      fecha_hora: toDatetimeLocal(evento.fecha_hora),
      tipo_evento: evento.tipo_evento ?? 'visita',
      id_atractivo: evento.id_atractivo ? String(evento.id_atractivo) : '',
    });
    setShowForm(true);
  };

  const handleSaveEvento = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        id_dia: Number(form.id_dia),
        id_atractivo: form.id_atractivo ? Number(form.id_atractivo) : null,
      };
      if (editingEventoId) {
        await updateEvento(id, editingEventoId, payload);
      } else {
        await createEvento(id, payload);
      }
      resetEventoForm();
      await reloadViaje();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvento = async (eventoId) => {
    if (!window.confirm(t('common.confirmDeleteActivity'))) return;
    try {
      await deleteEvento(id, eventoId);
      await reloadViaje();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDropAtractivo = async (dia, atractivo) => {
    setSaving(true);
    setError('');
    try {
      const fecha = dia.fecha?.slice(0, 10) ?? new Date().toISOString().slice(0, 10);
      await createEvento(id, {
        id_dia: dia.id_dia,
        titulo: atractivo.nombre,
        descripcion: atractivo.descripcion?.slice(0, 280) ?? '',
        fecha_hora: `${fecha}T10:00`,
        tipo_evento: 'visita',
        id_atractivo: atractivo.id_atractivo,
        latitud: atractivo.latitud,
        longitud: atractivo.longitud,
      });
      await reloadViaje();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleOptimizeDay = async (dia) => {
    if (!dia.eventos?.length) return;
    setSaving(true);
    setError('');
    try {
      const ordered = optimizeEventOrder(dia.eventos);
      let cursor = new Date(`${dia.fecha?.slice(0, 10) ?? '2026-01-01'}T09:00:00`);
      for (let i = 0; i < ordered.length; i += 1) {
        const evento = ordered[i];
        await updateEvento(id, evento.id_evento, {
          id_dia: dia.id_dia,
          fecha_hora: toDatetimeLocal(cursor.toISOString()),
        });
        const next = ordered[i + 1];
        if (next) {
          const from = getEventCoords(evento);
          const to = getEventCoords(next);
          const visitMin = evento.atractivo?.duracion_minutos ?? evento.duracion_minutos ?? 60;
          const travelMin = from && to ? estimateTravelMinutes(from.lat, from.lng, to.lat, to.lng) : 15;
          cursor = new Date(cursor.getTime() + (visitMin + travelMin) * 60000);
        }
      }
      await reloadViaje();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await inviteColaborador(id, inviteForm);
      setInviteForm({ correo: '', rol: 'Editor' });
      setShowInvite(false);
      await reloadViaje();
      setShareMsg(t('tripDetail.invitedOk'));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const copyShare = async (modo) => {
    if (modo === 'edicion' && !features.shareEdit) {
      setShareMsg(t('plans.featureLocked'));
      return;
    }
    try {
      const data = await generateShareLink(id, modo);
      const url = modo === 'edicion' ? data.url_edicion || data.url : data.url;
      await navigator.clipboard.writeText(url);
      setShareMsg(
        modo === 'lectura' ? t('tripDetail.shareReadCopied') : t('tripDetail.shareEditCopied'),
      );
      if (modo === 'edicion') setShowInvite(true);
    } catch {
      setShareMsg(t('tripDetail.shareError'));
    }
  };

  const handleRemoveColaborador = async (userId) => {
    if (!window.confirm(t('common.confirmRemoveCollaborator'))) return;
    try {
      await removeColaborador(id, userId);
      await reloadViaje();
    } catch (err) {
      setError(err.message);
    }
  };

  const findDayForDate = (fechaIso) => {
    const date = fechaIso.slice(0, 10);
    return viaje?.dias?.find((dia) => dia.fecha?.slice(0, 10) === date);
  };

  const handleImportICS = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !viaje) return;

    setSaving(true);
    setError('');
    setShareMsg('');
    try {
      const parsed = await readItineraryICSFile(file);
      if (!parsed.length) {
        setError(t('tripDetail.importEmpty'));
        return;
      }

      let imported = 0;
      for (const item of parsed) {
        const dia = findDayForDate(item.fecha_hora);
        if (!dia) continue;
        await createEvento(id, {
          id_dia: dia.id_dia,
          titulo: item.titulo,
          descripcion: item.descripcion,
          fecha_hora: item.fecha_hora,
          tipo_evento: item.tipo_evento,
        });
        imported += 1;
      }

      if (!imported) {
        setError(t('tripDetail.importNoDayMatch'));
        return;
      }

      await reloadViaje();
      setShareMsg(t('tripDetail.importOk').replace('{count}', String(imported)));
    } catch (err) {
      setError(err.message || t('tripDetail.importFail'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AppSkeleton rows={5} />;
  if (!viaje) return <AppAlert message={error || t('tripDetail.notFound')} />;

  const ownerUser = viaje.propietario;

  return (
    <AppPage>
      <AppPageHeader
        label={t('tripDetail.label')}
        title={viaje.nombre_viaje}
        subtitle={`${viaje.destino} · ${viaje.fecha_inicio?.slice(0, 10)} → ${viaje.fecha_fin?.slice(0, 10)}`}
      />

      <div className="app-page__actions">
        <button type="button" className="btn" onClick={() => setShowForm((v) => !v)}>
          {showForm ? t('common.cancel') : t('tripDetail.addActivity')}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => copyShare('lectura')}>
          {t('app.shareRead')}
        </button>
        {owner && features.shareEdit && (
          <button type="button" className="btn btn-secondary" onClick={() => copyShare('edicion')}>
            {t('app.shareEdit')}
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            const ok = downloadItineraryPDF(viaje, { limited: features.limitedPdf });
            if (!ok) setError(t('tripDetail.exportPdfFail'));
          }}
        >
          {t('app.exportPdf')}
          {features.limitedPdf ? ` (${t('plans.limited')})` : ''}
        </button>
        {features.fullIcsExport && (
          <button type="button" className="btn btn-secondary" onClick={() => downloadItineraryICS(viaje)}>
            {t('app.exportIcs')}
          </button>
        )}
        {features.icsImport && (
          <>
            <button type="button" className="btn btn-secondary" onClick={() => importInputRef.current?.click()}>
              {t('tripDetail.importIcs')}
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".ics,text/calendar"
              hidden
              onChange={handleImportICS}
            />
          </>
        )}
        <Link to={`/app/viajes/${id}/editar`} className="btn btn-secondary">
          {t('tripDetail.editTrip')}
        </Link>
        <Link to="/app/viajes" className="btn btn-secondary">
          {t('common.back')}
        </Link>
      </div>

      <AppAlert message={error} />
      {shareMsg && <p className="app-hint">{shareMsg}</p>}

      {owner && features.collaborators && (
        <section style={{ marginBottom: '1.5rem' }}>
          <h2 className="app-section-title">{t('tripDetail.collaborators')}</h2>
          {ownerUser && (
            <p className="app-hint">
              {t('tripDetail.owner')}: {ownerUser.nombre} {ownerUser.apellido} ({ownerUser.correo})
            </p>
          )}
          {viaje.colaboradores?.length ? (
            <ul className="app-collab-list">
              {viaje.colaboradores.map((c) => (
                <li key={c.id_usuario} className="app-collab-item">
                  <span>
                    {c.nombre} {c.apellido}
                    <small> · {c.pivot?.rol ?? c.rol}</small>
                    {c.correo && <small> · {c.correo}</small>}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleRemoveColaborador(c.id_usuario)}
                  >
                    {t('common.remove')}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="app-hint">{t('tripDetail.noCollaborators')}</p>
          )}
        </section>
      )}

      <ItineraryDragBoard atractivos={atractivos} dias={viaje.dias} onDropAtractivo={handleDropAtractivo} />

      <section style={{ marginBottom: '1.75rem' }}>
        <h2 className="app-section-title app-section-title--icon">
          <AppIcon name="map" size={20} /> {t('app.mapTitle')}
        </h2>
        <div className="app-map-day-tabs">
          <button
            type="button"
            className={`btn btn-secondary${mapDayId === 'all' ? ' active' : ''}`}
            onClick={() => setMapDayId('all')}
          >
            {t('app.mapAll')}
          </button>
          {viaje.dias?.map((dia) => (
            <button
              key={dia.id_dia}
              type="button"
              className={`btn btn-secondary${String(mapDayId) === String(dia.id_dia) ? ' active' : ''}`}
              onClick={() => setMapDayId(dia.id_dia)}
            >
              {t('app.mapDay')} {dia.numero_dia}
            </button>
          ))}
        </div>
        <TravelMap markers={mapMarkers} height={340} connect />
      </section>

      <AnimatePresence>
        {showInvite && owner && features.collaborators && (
          <form className="app-form" onSubmit={handleInvite} style={{ marginBottom: '1.5rem' }}>
            <h3 className="app-section-title">{t('app.shareEdit')}</h3>
            <div className="app-form__row">
              <div className="app-form__group">
                <label htmlFor="correo">{t('tripDetail.inviteEmail')}</label>
                <input
                  id="correo"
                  type="email"
                  value={inviteForm.correo}
                  onChange={(e) => setInviteForm((p) => ({ ...p, correo: e.target.value }))}
                  required
                />
              </div>
              <div className="app-form__group">
                <label htmlFor="rol_colab">{t('tripDetail.inviteRole')}</label>
                <select
                  id="rol_colab"
                  value={inviteForm.rol}
                  onChange={(e) => setInviteForm((p) => ({ ...p, rol: e.target.value }))}
                >
                  <option>{t('tripDetail.roleGuest')}</option>
                  <option>{t('tripDetail.roleCollaborator')}</option>
                  <option>{t('tripDetail.roleEditor')}</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn" disabled={saving}>
              {t('tripDetail.inviteBtn')}
            </button>
          </form>
        )}
      </AnimatePresence>

      {showForm && (
        <form className="app-form" onSubmit={handleSaveEvento} style={{ marginBottom: '1.5rem' }}>
          <h3 className="app-section-title">
            {editingEventoId ? t('tripDetail.editActivity') : t('tripDetail.newActivity')}
          </h3>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="id_dia">{t('tripDetail.activityDay')}</label>
              <select id="id_dia" name="id_dia" value={form.id_dia} onChange={handleChange} required>
                <option value="">{t('common.select')}</option>
                {viaje.dias?.map((dia) => (
                  <option key={dia.id_dia} value={dia.id_dia}>
                    {t('common.day')} {dia.numero_dia} — {dia.fecha?.slice(0, 10)}
                  </option>
                ))}
              </select>
            </div>
            <div className="app-form__group">
              <label htmlFor="fecha_hora">{t('tripDetail.activityDateTime')}</label>
              <input
                id="fecha_hora"
                name="fecha_hora"
                type="datetime-local"
                value={form.fecha_hora}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="app-form__group">
            <label htmlFor="titulo">{t('tripDetail.activityTitle')}</label>
            <input id="titulo" name="titulo" value={form.titulo} onChange={handleChange} required />
          </div>
          <div className="app-form__group">
            <label htmlFor="id_atractivo">{t('tripDetail.activityAtractivo')}</label>
            <select id="id_atractivo" name="id_atractivo" value={form.id_atractivo} onChange={handleChange}>
              <option value="">{t('common.none')}</option>
              {atractivos.map((a) => (
                <option key={a.id_atractivo} value={a.id_atractivo}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="app-card__actions">
            <button type="submit" className="btn" disabled={saving}>
              {t('common.save')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetEventoForm}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="app-itinerary">
        {viaje.dias?.map((dia, index) => (
          <AnimatedDay key={dia.id_dia} day={dia} index={index}>
            <div className="app-card__actions" style={{ marginBottom: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={saving || !dia.eventos?.length}
                onClick={() => handleOptimizeDay(dia)}
              >
                {t('app.optimizeDay')}
              </button>
            </div>
            {dia.eventos?.length ? (
              <>
                <ul className="app-day__events">
                  <AnimatePresence>
                    {dia.eventos.map((evento) => (
                      <AnimatedEvent
                        key={evento.id_evento}
                        evento={evento}
                        onEdit={handleEditEvento}
                        onDelete={() => handleDeleteEvento(evento.id_evento)}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
                <TravelLegs eventos={dia.eventos} />
              </>
            ) : (
              <AppEmpty icon="calendar" text={t('tripDetail.emptyDay')} />
            )}
          </AnimatedDay>
        ))}
      </div>
    </AppPage>
  );
}
