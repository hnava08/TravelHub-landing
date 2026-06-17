import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import AppPage, { AppAlert, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import MagneticButton from '../../components/MagneticButton';
import { createViaje, fetchViaje, updateViaje } from '../../services/api';

const emptyForm = {
  nombre_viaje: '',
  destino: '',
  descripcion: '',
  fecha_inicio: '',
  fecha_fin: '',
};

import { useI18n } from '../../context/I18nContext';
import { usePlan } from '../../hooks/usePlan';
import { validateTripDaysForPlan } from '../../utils/planStorage';

export default function ViajeFormPage() {
  const { t } = useI18n();
  const { planId } = usePlan();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;

    let active = true;

    async function load() {
      try {
        const data = await fetchViaje(id);
        if (!active) return;
        const v = data.viaje;
        setForm({
          nombre_viaje: v.nombre_viaje ?? '',
          destino: v.destino ?? '',
          descripcion: v.descripcion ?? '',
          fecha_inicio: v.fecha_inicio?.slice(0, 10) ?? '',
          fecha_fin: v.fecha_fin?.slice(0, 10) ?? '',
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
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const dayLimit = validateTripDaysForPlan(form.fecha_inicio, form.fecha_fin, planId);
    if (dayLimit) {
      setError(t('plans.tripDaysExceeded', { max: dayLimit.max, days: dayLimit.days }));
      return;
    }

    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await updateViaje(id, form);
        navigate(`/app/viajes/${id}`);
      } else {
        const data = await createViaje(form);
        navigate(`/app/viajes/${data.viaje.id_viaje}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AppSkeleton rows={4} />;

  return (
    <AppPage>
      <AppPageHeader
        label={isEdit ? t('common.edit') : t('trips.formNew')}
        title={isEdit ? t('trips.formEdit') : t('trips.formNew')}
        subtitle={t('trips.formSubtitle')}
      />

      <AppAlert message={error} />

      <motion.form
        className="app-form"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="app-form__group">
          <label htmlFor="nombre_viaje">{t('trips.formName')}</label>
          <input
            id="nombre_viaje"
            name="nombre_viaje"
            value={form.nombre_viaje}
            onChange={handleChange}
            required
          />
        </div>
        <div className="app-form__group">
          <label htmlFor="destino">{t('trips.formDestination')}</label>
          <input id="destino" name="destino" value={form.destino} onChange={handleChange} />
        </div>
        <div className="app-form__row">
          <div className="app-form__group">
            <label htmlFor="fecha_inicio">Fecha inicio</label>
            <input
              id="fecha_inicio"
              name="fecha_inicio"
              type="date"
              value={form.fecha_inicio}
              onChange={handleChange}
              required
            />
          </div>
          <div className="app-form__group">
            <label htmlFor="fecha_fin">{t('trips.formEnd')}</label>
            <input
              id="fecha_fin"
              name="fecha_fin"
              type="date"
              value={form.fecha_fin}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="app-form__group">
          <label htmlFor="descripcion">{t('trips.formDescription')}</label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows={3}
            value={form.descripcion}
            onChange={handleChange}
          />
        </div>
        <div className="app-card__actions">
          <MagneticButton type="submit" className="btn" disabled={saving}>
            {saving ? t('common.saving') : isEdit ? t('common.save') : t('trips.formCreate')}
          </MagneticButton>
          <Link to={isEdit ? `/app/viajes/${id}` : '/app/viajes'} className="btn btn-secondary">
            {t('common.cancel')}
          </Link>
        </div>
      </motion.form>
    </AppPage>
  );
}
