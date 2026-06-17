import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppMetricCard, { QuickActionGrid } from '../../components/app/AppMetricCard';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { fetchDashboard, fetchViajes } from '../../services/api';
import '../../components/app/AppMetricCard.css';

export default function DashboardHomePage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [dashboard, setDashboard] = useState(null);
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const quickActions = useMemo(
    () => [
      { to: '/app/viajes/nuevo', icon: 'plane', title: t('dashboard.qaNewTrip'), subtitle: t('dashboard.qaNewTripSub'), accent: 'teal' },
      { to: '/app/mapa', icon: 'map', title: t('dashboard.qaMap'), subtitle: t('dashboard.qaMapSub'), accent: 'gold' },
      { to: '/app/atractivos', icon: 'pin', title: t('dashboard.qaAtractivos'), subtitle: t('dashboard.qaAtractivosSub'), accent: 'gold' },
      { to: '/app/experiencias', icon: 'target', title: t('dashboard.qaExperiencias'), subtitle: t('dashboard.qaExperienciasSub'), accent: 'coral' },
      { to: '/app/reservas', icon: 'ticket', title: t('dashboard.qaReservas'), subtitle: t('dashboard.qaReservasSub'), accent: 'sand' },
      { to: '/app/rutas', icon: 'route', title: t('dashboard.qaRutas'), subtitle: t('dashboard.qaRutasSub'), accent: 'gold' },
    ],
    [t],
  );

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      try {
        const dash = await fetchDashboard();
        if (active) setDashboard(dash);
      } catch (err) {
        if (active) setError(err.message || t('dashboard.loadError'));
      }

      try {
        const viajesData = await fetchViajes();
        if (active) setViajes((viajesData.viajes ?? []).slice(0, 3));
      } catch (err) {
        if (active) {
          setError((prev) => prev || err.message || t('dashboard.tripsLoadError'));
        }
      }

      if (active) setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [t]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.greetingMorning');
    if (hour < 19) return t('dashboard.greetingAfternoon');
    return t('dashboard.greetingEvening');
  };

  const metricas = dashboard?.metricas ?? null;

  return (
    <AppPage>
      <AppPageHeader
        label={t('dashboard.label')}
        title={`${greeting()}, ${user?.nombre ?? t('dashboard.travelerFallback')}`}
        subtitle={t('dashboard.subtitle')}
      />

      <AppAlert message={error} />

      {(loading || (!metricas && !error)) && <AppSkeleton rows={4} />}

      {metricas && !loading && (
        <>
          <QuickActionGrid actions={quickActions} />

          <ul className="app-metrics">
            <AppMetricCard value={metricas.viajes} label={t('dashboard.activeTrips')} icon="plane" accent="teal" />
            <AppMetricCard value={metricas.atractivos} label={t('dashboard.attractions')} icon="pin" accent="gold" />
            <AppMetricCard value={metricas.experiencias} label={t('dashboard.experiences')} icon="target" accent="coral" />
            <AppMetricCard value={metricas.reservas} label={t('dashboard.myBookings')} icon="ticket" accent="sand" />
          </ul>

          <div className="app-page__actions">
            <Link to="/app/viajes/nuevo" className="btn">
              {t('dashboard.createTrip')}
            </Link>
            <Link to="/app/viajes" className="btn btn-secondary">
              {t('dashboard.viewAll')}
            </Link>
          </div>

          <section>
            <h2 className="app-section-title">
              <span aria-hidden="true">🧳</span> {t('dashboard.recentTrips')}
            </h2>

            {viajes.length === 0 ? (
              <AppEmpty icon="globe" title={t('dashboard.noTripsTitle')} text={t('dashboard.noTripsText')} />
            ) : (
              <ul className="app-grid">
                {viajes.map((viaje) => (
                  <li key={viaje.id_viaje} className="app-card">
                    <h3>{viaje.nombre_viaje}</h3>
                    <p>{viaje.destino}</p>
                    <span className="app-badge">
                      {viaje.dias?.length ?? 0} {t('dashboard.plannedDays')}
                    </span>
                    <div className="app-card__actions">
                      <Link to={`/app/viajes/${viaje.id_viaje}`} className="btn btn-secondary">
                        {t('dashboard.viewItinerary')}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {!loading && !metricas && (
        <AppEmpty
          icon="alert"
          title={error ? t('dashboard.loadFailedTitle') : t('dashboard.noDataTitle')}
          text={error ? t('dashboard.backendHint') : t('dashboard.noDashboardData')}
        />
      )}
    </AppPage>
  );
}
