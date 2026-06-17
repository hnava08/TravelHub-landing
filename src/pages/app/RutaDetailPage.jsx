import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import AnimatedAppCard from '../../components/app/AnimatedAppCard';
import AppCardImage from '../../components/app/AppCardImage';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import TravelMap from '../../components/app/TravelMap';
import MagneticButton from '../../components/MagneticButton';
import { fetchRuta } from '../../services/api';
import { markersFromAtractivos } from '../../utils/mapHelpers';

import { useI18n } from '../../context/I18nContext';

export default function RutaDetailPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const [ruta, setRuta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchRuta(id);
        if (active) setRuta(data.ruta);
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

  const markers = useMemo(() => markersFromAtractivos(ruta?.atractivos ?? []), [ruta]);
  const routeTypeLabel = (tipo) => t(`rutas.types.${tipo}`) || tipo;

  if (loading) return <AppSkeleton rows={4} />;
  if (!ruta) return <AppAlert message={error || t('rutas.notFound')} />;

  return (
    <AppPage>
      <AppPageHeader
        label={ruta.oficial ? t('rutas.officialLabel') : t('rutas.thematicLabel')}
        title={ruta.nombre}
        subtitle={`${ruta.destino} · ${routeTypeLabel(ruta.tipo_ruta)}${ruta.duracion_dias ? ` · ${ruta.duracion_dias} ${t('rutas.suggestedDays')}` : ''}`}
      />

      <motion.div
        className="app-page__actions"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link to="/app/rutas" className="btn btn-secondary">
          ← {t('rutas.backToList')}
        </Link>
        <MagneticButton to="/app/viajes/nuevo" className="btn">
          {t('rutas.createInspiredTrip')}
        </MagneticButton>
      </motion.div>

      {ruta.descripcion && (
        <motion.p
          style={{ marginBottom: '1.75rem', maxWidth: '60ch' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {ruta.descripcion}
        </motion.p>
      )}

      <section style={{ marginBottom: '1.75rem' }}>
        <h2 className="app-section-title">{t('rutas.mapTitle')}</h2>
        <TravelMap markers={markers} height={340} connect />
      </section>

      <h2 className="app-section-title">{t('rutas.stopsTitle')}</h2>

      {ruta.atractivos?.length ? (
        <ul className="app-grid">
          {ruta.atractivos.map((a, index) => (
            <AnimatedAppCard key={a.id_atractivo} index={index}>
              <AppCardImage item={a} kind="atractivo" alt={a.nombre} />
              <span className="app-badge">{t('badges.step', { n: a.pivot?.orden ?? index + 1 })}</span>
              {a.pivot?.dia_sugerido && (
                <span className="app-badge">
                  {t('common.day')} {a.pivot.dia_sugerido}
                </span>
              )}
              <h3>{a.nombre}</h3>
              <p>
                {a.categoria} · {a.zona}
              </p>
              <p>
                {a.descripcion?.slice(0, 120)}
                {a.descripcion?.length > 120 ? '…' : ''}
              </p>
            </AnimatedAppCard>
          ))}
        </ul>
      ) : (
        <AppEmpty icon="map" text={t('rutas.emptyStops')} />
      )}
    </AppPage>
  );
}
