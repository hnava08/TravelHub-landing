import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AnimatedAppCard from '../../components/app/AnimatedAppCard';
import AppCardImage from '../../components/app/AppCardImage';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import MagneticButton from '../../components/MagneticButton';
import { deleteViaje, fetchViajes } from '../../services/api';

import { useI18n } from '../../context/I18nContext';

export default function ViajesPage() {
  const { t } = useI18n();
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchViajes();
        if (active) setViajes(data.viajes ?? []);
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
  }, []);

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(t('common.confirmDeleteTrip').replace('{name}', nombre))) return;
    try {
      await deleteViaje(id);
      setViajes((prev) => prev.filter((v) => v.id_viaje !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AppPage>
      <AppPageHeader
        label={t('trips.label')}
        title={t('trips.title')}
        subtitle={t('trips.subtitle')}
      />

      <motion.div
        className="app-page__actions"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <MagneticButton to="/app/viajes/nuevo" className="btn">
          {t('trips.newTrip')}
        </MagneticButton>
      </motion.div>

      <AppAlert message={error} />
      {loading && <AppSkeleton rows={3} />}

      {!loading && viajes.length === 0 && (
        <AppEmpty icon="plane" title={t('trips.emptyTitle')} text={t('trips.emptyText')} />
      )}

      {!loading && viajes.length > 0 && (
        <ul className="app-grid">
          {viajes.map((viaje, index) => (
            <AnimatedAppCard key={viaje.id_viaje} index={index}>
              <AppCardImage item={viaje} kind="viaje" alt={viaje.nombre_viaje} />
              <h3>{viaje.nombre_viaje}</h3>
              <p>{viaje.destino || t('common.noDestination')}</p>
              <p>
                {viaje.fecha_inicio?.slice(0, 10)} → {viaje.fecha_fin?.slice(0, 10)}
              </p>
              <span className="app-badge">
                {viaje.dias?.length ?? 0} {t('common.days')}
              </span>
              <div className="app-card__actions">
                <Link to={`/app/viajes/${viaje.id_viaje}`} className="btn btn-secondary">
                  {t('common.itinerary')}
                </Link>
                <Link to={`/app/viajes/${viaje.id_viaje}/editar`} className="btn btn-secondary">
                  {t('common.edit')}
                </Link>
                <motion.button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleDelete(viaje.id_viaje, viaje.nombre_viaje)}
                  whileTap={{ scale: 0.95 }}
                >
                  {t('common.delete')}
                </motion.button>
              </div>
            </AnimatedAppCard>
          ))}
        </ul>
      )}
    </AppPage>
  );
}
