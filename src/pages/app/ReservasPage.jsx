import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import {
  createReserva,
  deleteReserva,
  fetchReservas,
  fetchViajes,
  updateReserva,
} from '../../services/api';
import { useI18n } from '../../context/I18nContext';
import { toDatetimeLocal } from '../../utils/appHelpers';
import { buildReservaPayload } from '../../utils/reservaHelpers';

const BOOKING_TYPES = ['Hotel', 'Vuelo', 'Transporte', 'Experiencia', 'Otro'];
const BOOKING_STATUSES = ['Activa', 'Confirmada', 'Cancelada', 'Pendiente'];

const emptyForm = {
  id_viaje: '',
  tipo_reserva: 'Hotel',
  proveedor: '',
  codigo_reserva: '',
  origen: '',
  destino: '',
  fecha_inicio: '',
  fecha_fin: '',
  estado: 'Activa',
  id_experiencia: '',
};

export default function ReservasPage() {
  const { t } = useI18n();
  const location = useLocation();
  const navPrefill = location.state?.prefill;
  const [reservas, setReservas] = useState([]);
  const [viajes, setViajes] = useState([]);
  const [form, setForm] = useState(() =>
    navPrefill ? { ...emptyForm, ...navPrefill } : emptyForm,
  );
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(Boolean(navPrefill));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success] = useState(() => location.state?.success ?? '');
  const [experienciaNombre] = useState(() => location.state?.fromExperiencia ?? '');

  useEffect(() => {
    if (location.state?.success) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state?.success]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [reservasData, viajesData] = await Promise.all([fetchReservas(), fetchViajes()]);
      setReservas(reservasData.reservas ?? []);
      setViajes(viajesData.viajes ?? []);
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
        const [reservasData, viajesData] = await Promise.all([fetchReservas(), fetchViajes()]);
        if (!active) return;
        setReservas(reservasData.reservas ?? []);
        const loadedViajes = viajesData.viajes ?? [];
        setViajes(loadedViajes);

        if (navPrefill && loadedViajes.length === 1) {
          setForm((prev) =>
            prev.id_viaje ? prev : { ...prev, id_viaje: String(loadedViajes[0].id_viaje) },
          );
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [navPrefill]);

  useEffect(() => {
    if (navPrefill) window.history.replaceState({}, document.title);
  }, [navPrefill]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (reserva) => {
    setEditingId(reserva.id_reserva);
    setForm({
      id_viaje: String(reserva.id_viaje ?? ''),
      tipo_reserva: reserva.tipo_reserva ?? 'Hotel',
      proveedor: reserva.proveedor ?? '',
      codigo_reserva: reserva.codigo_reserva ?? '',
      origen: reserva.origen ?? '',
      destino: reserva.destino ?? '',
      fecha_inicio: toDatetimeLocal(reserva.fecha_inicio),
      fecha_fin: toDatetimeLocal(reserva.fecha_fin),
      estado: reserva.estado ?? 'Activa',
      id_experiencia: reserva.id_experiencia ? String(reserva.id_experiencia) : '',
    });
    setShowForm(true);
  };

  const buildPayload = () => buildReservaPayload(form);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.id_viaje) {
      setError(t('reservas.tripRequired'));
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await updateReserva(editingId, payload);
      } else {
        await createReserva(payload);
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
    if (!window.confirm(t('reservas.confirmDelete'))) return;
    try {
      await deleteReserva(id);
      setReservas((prev) => prev.filter((r) => r.id_reserva !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AppPage>
      <AppPageHeader
        label={t('reservas.label')}
        title={t('reservas.title')}
        subtitle={t('reservas.subtitle')}
      />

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
          {showForm && !editingId ? t('common.cancel') : t('reservas.newBtn')}
        </button>
      </div>

      <AppAlert message={error} />
      <AppAlert type="success" message={success} />

      {experienciaNombre && showForm && (
        <p className="app-hint" style={{ marginBottom: '1rem' }}>
          {t('reservas.fromExperienceHint', { name: experienciaNombre })}
        </p>
      )}

      {showForm && viajes.length === 0 && !loading && (
        <AppAlert
          message={
            <>
              {t('reservas.noTrips')}{' '}
              <Link to="/app/viajes/nuevo">{t('reservas.createTripLink')}</Link>
            </>
          }
        />
      )}

      {showForm && viajes.length > 0 && (
        <form className="app-form" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <h3 className="app-section-title">
            {editingId ? t('reservas.editFormTitle') : t('reservas.newFormTitle')}
          </h3>
          <div className="app-form__group">
            <label htmlFor="id_viaje">{t('forms.trip')}</label>
            <select
              id="id_viaje"
              name="id_viaje"
              value={form.id_viaje}
              onChange={handleChange}
              required
              disabled={Boolean(editingId)}
            >
              <option value="">{t('reservas.tripPlaceholder')}</option>
              {viajes.map((v) => (
                <option key={v.id_viaje} value={v.id_viaje}>
                  {v.nombre_viaje}
                </option>
              ))}
            </select>
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="tipo_reserva">{t('forms.type')}</label>
              <select id="tipo_reserva" name="tipo_reserva" value={form.tipo_reserva} onChange={handleChange}>
                {BOOKING_TYPES.map((key) => (
                  <option key={key} value={key}>
                    {t(`reservas.types.${key}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="app-form__group">
              <label htmlFor="estado">{t('forms.status')}</label>
              <select id="estado" name="estado" value={form.estado} onChange={handleChange}>
                {BOOKING_STATUSES.map((key) => (
                  <option key={key} value={key}>
                    {t(`reservas.statuses.${key}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="proveedor">{t('forms.provider')}</label>
              <input id="proveedor" name="proveedor" value={form.proveedor} onChange={handleChange} />
            </div>
            <div className="app-form__group">
              <label htmlFor="codigo_reserva">{t('forms.code')}</label>
              <input
                id="codigo_reserva"
                name="codigo_reserva"
                value={form.codigo_reserva}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="fecha_inicio">{t('forms.startDate')}</label>
              <input
                id="fecha_inicio"
                name="fecha_inicio"
                type="datetime-local"
                value={form.fecha_inicio}
                onChange={handleChange}
                required
              />
            </div>
            <div className="app-form__group">
              <label htmlFor="fecha_fin">{t('forms.endDate')}</label>
              <input
                id="fecha_fin"
                name="fecha_fin"
                type="datetime-local"
                value={form.fecha_fin}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="app-card__actions">
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('common.saving')
                : editingId
                  ? t('common.saveChanges')
                  : t('reservas.createBtn')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      {loading && <AppSkeleton rows={3} />}

      {!loading && reservas.length === 0 && (
        <AppEmpty icon="ticket" title={t('reservas.emptyTitle')} text={t('reservas.emptyText')} />
      )}

      {!loading && reservas.length > 0 && (
        <div className="app-table-wrap">
          <table className="app-table">
            <thead>
              <tr>
                <th>{t('reservas.tableTrip')}</th>
                <th>{t('reservas.tableType')}</th>
                <th>{t('reservas.tableProvider')}</th>
                <th>{t('reservas.tableDate')}</th>
                <th>{t('reservas.tableStatus')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.id_reserva}>
                  <td>{r.viaje?.nombre_viaje}</td>
                  <td>{t(`reservas.types.${r.tipo_reserva}`) || r.tipo_reserva}</td>
                  <td>{r.proveedor || '—'}</td>
                  <td>{r.fecha_inicio?.replace('T', ' ').slice(0, 16)}</td>
                  <td>{t(`reservas.statuses.${r.estado}`) || r.estado}</td>
                  <td>
                    <div className="app-card__actions">
                      <button type="button" className="btn btn-secondary" onClick={() => handleEdit(r)}>
                        {t('common.edit')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleDelete(r.id_reserva)}
                      >
                        {t('common.delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppPage>
  );
}
