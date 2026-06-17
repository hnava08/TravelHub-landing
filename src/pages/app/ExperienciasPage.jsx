import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import AnimatedAppCard from '../../components/app/AnimatedAppCard';
import AppCardImage from '../../components/app/AppCardImage';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import PageContext from '../../components/app/PageContext';
import SearchField from '../../components/app/SearchField';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import {
  createExperiencia,
  createReserva,
  deleteExperiencia,
  fetchAtractivos,
  fetchExperiencias,
  fetchViajes,
  updateExperiencia,
} from '../../services/api';
import { canEditExperiencia, canManageExperiencias, toDatetimeLocal } from '../../utils/appHelpers';
import { bobToUsdInput, formatUsdAmount, usdToBob } from '../../utils/currency';
import { buildReservaPayload, isRealExternalBookingLink, resolveExperienceBooking } from '../../utils/reservaHelpers';

const emptyForm = {
  nombre: '',
  descripcion: '',
  precio: '',
  duracion_minutos: '',
  enlace_reserva: '',
  cupo_maximo: '',
  disponibilidad: '',
  id_atractivo: '',
};

export default function ExperienciasPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const manager = canManageExperiencias(user?.rol);

  const [experiencias, setExperiencias] = useState([]);
  const [atractivos, setAtractivos] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [bookingExp, setBookingExp] = useState(null);
  const [bookingViajes, setBookingViajes] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSaving, setBookingSaving] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingForm, setBookingForm] = useState({
    id_viaje: '',
    fecha_inicio: '',
  });

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { buscar };
      const data = await fetchExperiencias(params);
      setExperiencias(data.experiencias ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function init() {
      setLoading(true);
      setError('');
      try {
        const params = { buscar };
        const [expData, atrData] = await Promise.all([
          fetchExperiencias(params),
          manager ? fetchAtractivos() : Promise.resolve({ atractivos: [] }),
        ]);
        if (!active) return;
        setExperiencias(expData.experiencias ?? []);
        setAtractivos(atrData.atractivos ?? []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(init, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [buscar, manager]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (exp) => {
    setEditingId(exp.id_experiencia);
    setForm({
      nombre: exp.nombre ?? '',
      descripcion: exp.descripcion ?? '',
      precio: exp.precio != null ? bobToUsdInput(exp.precio) : '',
      duracion_minutos: exp.duracion_minutos ?? '',
      enlace_reserva: exp.enlace_reserva ?? '',
      cupo_maximo: exp.cupo_maximo ?? '',
      disponibilidad: exp.disponibilidad ?? '',
      id_atractivo: exp.id_atractivo ? String(exp.id_atractivo) : '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        precio: usdToBob(Number(form.precio)),
        duracion_minutos: form.duracion_minutos ? Number(form.duracion_minutos) : null,
        cupo_maximo: form.cupo_maximo ? Number(form.cupo_maximo) : null,
        disponibilidad: form.disponibilidad || null,
        id_atractivo: form.id_atractivo ? Number(form.id_atractivo) : null,
      };
      if (editingId) {
        await updateExperiencia(editingId, payload);
      } else {
        await createExperiencia(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('experiencias.confirmDeactivate'))) return;
    try {
      await deleteExperiencia(id);
      setExperiencias((prev) => prev.filter((e) => e.id_experiencia !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const closeBooking = () => {
    setBookingExp(null);
    setBookingViajes([]);
    setBookingError('');
    setBookingForm({ id_viaje: '', fecha_inicio: '' });
  };

  const handleReservar = async (exp) => {
    setSuccess('');
    setError('');

    const action = resolveExperienceBooking(exp);

    if (action.mode === 'external') {
      window.open(action.url, '_blank', 'noopener,noreferrer');
      return;
    }

    if (action.mode === 'portal') {
      navigate(`/app/reserva/${action.experienceId}`);
      return;
    }

    setBookingExp(exp);
    setBookingLoading(true);
    setBookingError('');
    setBookingForm({
      id_viaje: '',
      fecha_inicio: toDatetimeLocal(new Date().toISOString()),
    });

    try {
      const data = await fetchViajes();
      const viajes = data.viajes ?? [];
      setBookingViajes(viajes);
      if (viajes.length === 1) {
        setBookingForm((prev) => ({ ...prev, id_viaje: String(viajes[0].id_viaje) }));
      }
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBookingForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingExp) return;

    if (!bookingForm.id_viaje) {
      setBookingError(t('reservas.tripRequired'));
      return;
    }

    setBookingSaving(true);
    setBookingError('');
    try {
      await createReserva(
        buildReservaPayload({
          id_viaje: bookingForm.id_viaje,
          tipo_reserva: 'Experiencia',
          proveedor: bookingExp.nombre,
          id_experiencia: String(bookingExp.id_experiencia),
          fecha_inicio: bookingForm.fecha_inicio,
          fecha_fin: '',
          estado: 'Activa',
        }),
      );
      closeBooking();
      setSuccess(t('experiencias.bookSuccess', { name: bookingExp.nombre }));
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingSaving(false);
    }
  };

  return (
    <AppPage>
      <AppPageHeader
        label={t('experiencias.label')}
        title={t('experiencias.title')}
        subtitle={t('experiencias.subtitleBrowse')}
        icon="activity"
      />

      <PageContext
        icon="target"
        accent="coral"
        title={t('experiencias.contextTitle')}
        text={t('experiencias.contextText')}
      />

      {manager && (
        <div className="app-page__actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (showForm && !editingId) resetForm();
              else {
                resetForm();
                setShowForm(true);
              }
            }}
          >
            {showForm && !editingId ? t('common.cancel') : t('experiencias.newBtn')}
          </button>
        </div>
      )}

      <motion.div
        className="app-filters"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <SearchField
          id="experiencias-buscar"
          placeholder={t('experiencias.search')}
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
        />
      </motion.div>

      <AppAlert message={error} />
      <AppAlert type="success" message={success} />

      {showForm && manager && (
        <form className="app-form" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <h3 className="app-section-title">
            {editingId ? t('experiencias.editFormTitle') : t('experiencias.newFormTitle')}
          </h3>
          <div className="app-form__group">
            <label htmlFor="nombre">{t('forms.name')}</label>
            <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
          </div>
          <div className="app-form__group">
            <label htmlFor="descripcion">{t('forms.description')}</label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={3}
              value={form.descripcion}
              onChange={handleChange}
            />
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="precio">{t('forms.priceBs')}</label>
              <input
                id="precio"
                name="precio"
                type="number"
                step="0.01"
                value={form.precio}
                onChange={handleChange}
                required
              />
            </div>
            <div className="app-form__group">
              <label htmlFor="duracion_minutos">{t('forms.durationMin')}</label>
              <input
                id="duracion_minutos"
                name="duracion_minutos"
                type="number"
                value={form.duracion_minutos}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="cupo_maximo">{t('forms.maxCapacity')}</label>
              <input
                id="cupo_maximo"
                name="cupo_maximo"
                type="number"
                value={form.cupo_maximo}
                onChange={handleChange}
              />
            </div>
            <div className="app-form__group">
              <label htmlFor="id_atractivo">{t('forms.linkedAttraction')}</label>
              <select id="id_atractivo" name="id_atractivo" value={form.id_atractivo} onChange={handleChange}>
                <option value="">{t('common.none')}</option>
                {atractivos.map((a) => (
                  <option key={a.id_atractivo} value={a.id_atractivo}>
                    {a.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="app-form__group">
            <label htmlFor="disponibilidad">{t('experiencias.availability')}</label>
            <input
              id="disponibilidad"
              name="disponibilidad"
              placeholder={t('experiencias.availabilityPlaceholder')}
              value={form.disponibilidad}
              onChange={handleChange}
            />
          </div>
          <div className="app-form__group">
            <label htmlFor="enlace_reserva">{t('forms.bookingLinkOptional')}</label>
            <input
              id="enlace_reserva"
              name="enlace_reserva"
              value={form.enlace_reserva}
              onChange={handleChange}
              placeholder={t('forms.bookingLinkPlaceholder')}
            />
          </div>
          <div className="app-card__actions">
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('common.saving')
                : editingId
                  ? t('common.saveChanges')
                  : t('experiencias.publishBtn')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      {loading && <AppSkeleton rows={3} />}

      {!loading && experiencias.length === 0 && (
        <AppEmpty icon="target" title={t('experiencias.emptyTitle')} text={t('experiencias.emptyText')} />
      )}

      {!loading && experiencias.length > 0 && (
        <ul className="app-grid">
          {experiencias.map((exp, index) => (
            <AnimatedAppCard key={exp.id_experiencia} index={index}>
              <AppCardImage item={{ ...exp, categoria: 'experiencia' }} kind="experiencia" alt={exp.nombre} />
              <h3>{exp.nombre}</h3>
              {exp.atractivo && <span className="app-badge">{exp.atractivo.nombre}</span>}
              {!exp.activo && canEditExperiencia(exp, user) && (
                <span className="app-badge">{t('badges.inactiveF')}</span>
              )}
              <p>
                {exp.descripcion?.slice(0, 140)}
                {exp.descripcion?.length > 140 ? '…' : ''}
              </p>
              <p>
                <strong>{formatUsdAmount(exp.precio) ?? t('common.free')}</strong>
                {exp.duracion_minutos ? ` · ${exp.duracion_minutos} ${t('common.minutesShort')}` : ''}
                {exp.disponibilidad ? ` · ${exp.disponibilidad}` : ''}
              </p>
              <div className="app-card__actions">
                <button type="button" className="btn btn-secondary" onClick={() => handleReservar(exp)}>
                  {isRealExternalBookingLink(exp.enlace_reserva)
                    ? t('experiencias.bookExternal')
                    : exp.enlace_reserva
                      ? t('experiencias.bookPortal')
                      : t('experiencias.book')}{' '}
                  →
                </button>
                {canEditExperiencia(exp, user) && (
                  <>
                    <button type="button" className="btn btn-secondary" onClick={() => handleEdit(exp)}>
                      {t('common.edit')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleDelete(exp.id_experiencia)}
                    >
                      {t('common.deactivate')}
                    </button>
                  </>
                )}
              </div>
            </AnimatedAppCard>
          ))}
        </ul>
      )}

      {bookingExp && (
        <div className="app-modal-backdrop" role="presentation" onClick={closeBooking}>
          <div
            className="app-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="booking-modal-title" className="app-section-title">
              {t('experiencias.bookModalTitle', { name: bookingExp.nombre })}
            </h3>

            {bookingLoading && <AppSkeleton rows={2} />}

            {!bookingLoading && bookingViajes.length === 0 && (
              <p className="app-hint">
                {t('reservas.noTrips')}{' '}
                <Link to="/app/viajes/nuevo" onClick={closeBooking}>
                  {t('reservas.createTripLink')}
                </Link>
              </p>
            )}

            {!bookingLoading && bookingViajes.length > 0 && (
              <form className="app-form" onSubmit={handleBookingSubmit}>
                <div className="app-form__group">
                  <label htmlFor="booking_id_viaje">{t('reservas.tripLabel')}</label>
                  <select
                    id="booking_id_viaje"
                    name="id_viaje"
                    value={bookingForm.id_viaje}
                    onChange={handleBookingChange}
                    required
                  >
                    <option value="">{t('reservas.tripPlaceholder')}</option>
                    {bookingViajes.map((v) => (
                      <option key={v.id_viaje} value={v.id_viaje}>
                        {v.nombre_viaje}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="app-form__group">
                  <label htmlFor="booking_fecha_inicio">{t('reservas.dateLabel')}</label>
                  <input
                    id="booking_fecha_inicio"
                    name="fecha_inicio"
                    type="datetime-local"
                    value={bookingForm.fecha_inicio}
                    onChange={handleBookingChange}
                    required
                  />
                </div>
                <AppAlert message={bookingError} />
                <div className="app-card__actions">
                  <button type="submit" className="btn" disabled={bookingSaving}>
                    {bookingSaving ? t('reservas.saving') : t('experiencias.confirmBook')}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={closeBooking}>
                    {t('common.cancel')}
                  </button>
                </div>
              </form>
            )}

            {!bookingLoading && bookingViajes.length === 0 && (
              <div className="app-card__actions" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={closeBooking}>
                  {t('common.cancel')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AppPage>
  );
}
