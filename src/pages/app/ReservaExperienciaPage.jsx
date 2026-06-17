import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppPage, { AppAlert, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import { useI18n } from '../../context/I18nContext';
import { createReserva, fetchExperiencia, fetchViajes } from '../../services/api';
import { toDatetimeLocal } from '../../utils/appHelpers';
import { formatUsdAmount } from '../../utils/currency';
import { buildReservaPayload } from '../../utils/reservaHelpers';

export default function ReservaExperienciaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();

  const [experiencia, setExperiencia] = useState(null);
  const [viajes, setViajes] = useState([]);
  const [form, setForm] = useState({ id_viaje: '', fecha_inicio: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [expData, viajesData] = await Promise.all([
          fetchExperiencia(id),
          fetchViajes(),
        ]);
        if (!active) return;
        setExperiencia(expData.experiencia ?? null);
        const loadedViajes = viajesData.viajes ?? [];
        setViajes(loadedViajes);
        setForm({
          id_viaje: loadedViajes.length === 1 ? String(loadedViajes[0].id_viaje) : '',
          fecha_inicio: toDatetimeLocal(new Date().toISOString()),
        });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!experiencia) return;

    if (!form.id_viaje) {
      setError(t('reservas.tripRequired'));
      return;
    }

    setSaving(true);
    setError('');
    try {
      await createReserva(
        buildReservaPayload({
          id_viaje: form.id_viaje,
          tipo_reserva: 'Experiencia',
          proveedor: experiencia.nombre,
          id_experiencia: String(experiencia.id_experiencia),
          fecha_inicio: form.fecha_inicio,
          fecha_fin: '',
          estado: 'Activa',
        }),
      );
      navigate('/app/reservas', {
        state: { success: t('experiencias.bookSuccess', { name: experiencia.nombre }) },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppPage>
      <div className="booking-portal">
        <AppPageHeader
          label={t('experiencias.bookPortalLabel')}
          title={experiencia?.nombre ?? t('experiencias.bookPortalTitle')}
          subtitle={t('experiencias.bookPortalSubtitle')}
        />

        {loading && <AppSkeleton rows={3} />}

        {!loading && !experiencia && (
          <AppAlert message={t('experiencias.notFound')} />
        )}

        {!loading && experiencia && (
          <>
            <div className="booking-portal__summary">
              <p>{experiencia.descripcion}</p>
              <p>
                <strong>{formatUsdAmount(experiencia.precio) ?? t('common.free')}</strong>
                {experiencia.duracion_minutos
                  ? ` · ${experiencia.duracion_minutos} ${t('common.minutesShort')}`
                  : ''}
                {experiencia.disponibilidad ? ` · ${experiencia.disponibilidad}` : ''}
              </p>
            </div>

            {viajes.length === 0 ? (
              <p className="app-hint">
                {t('reservas.noTrips')}{' '}
                <Link to="/app/viajes/nuevo">{t('reservas.createTripLink')}</Link>
              </p>
            ) : (
              <form className="app-form" onSubmit={handleSubmit}>
                <div className="app-form__group">
                  <label htmlFor="id_viaje">{t('reservas.tripLabel')}</label>
                  <select
                    id="id_viaje"
                    name="id_viaje"
                    value={form.id_viaje}
                    onChange={handleChange}
                    required
                  >
                    <option value="">{t('reservas.tripPlaceholder')}</option>
                    {viajes.map((v) => (
                      <option key={v.id_viaje} value={v.id_viaje}>
                        {v.nombre_viaje}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="app-form__group">
                  <label htmlFor="fecha_inicio">{t('reservas.dateLabel')}</label>
                  <input
                    id="fecha_inicio"
                    name="fecha_inicio"
                    type="datetime-local"
                    value={form.fecha_inicio}
                    onChange={handleChange}
                    required
                  />
                </div>
                <AppAlert message={error} />
                <div className="app-card__actions">
                  <button type="submit" className="btn" disabled={saving}>
                    {saving ? t('reservas.saving') : t('experiencias.confirmBook')}
                  </button>
                  <Link to="/app/experiencias" className="btn btn-secondary">
                    {t('common.cancel')}
                  </Link>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </AppPage>
  );
}
