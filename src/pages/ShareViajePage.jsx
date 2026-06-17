import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppEntryLink from '../components/AppEntryLink';
import Logo from '../components/Logo';
import LangToggle from '../components/LangToggle';
import TravelMap from '../components/app/TravelMap';
import { useI18n } from '../context/I18nContext';
import { fetchSharedViaje } from '../services/api';
import { markersFromViaje } from '../utils/mapHelpers';
import './ShareViajePage.css';

export default function ShareViajePage() {
  const { token } = useParams();
  const { t } = useI18n();
  const [viaje, setViaje] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modo, setModo] = useState('lectura');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchSharedViaje(token);
        if (active) {
          setViaje(data.viaje);
          setModo(data.modo ?? 'lectura');
        }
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
  }, [token]);

  const markers = useMemo(() => markersFromViaje(viaje), [viaje]);

  if (loading) {
    return (
      <div className="share-page">
        <LangToggle className="share-page__lang" />
        <p>{t('share.loading')}</p>
      </div>
    );
  }

  if (error || !viaje) {
    return (
      <div className="share-page">
        <LangToggle className="share-page__lang" />
        <header className="share-page__header">
          <Logo size={32} />
        </header>
        <p>{error || t('share.unavailable')}</p>
        <AppEntryLink to="/login" className="btn">
          {t('nav.login')}
        </AppEntryLink>
      </div>
    );
  }

  return (
    <div className="share-page">
      <LangToggle className="share-page__lang" />
      <header className="share-page__header">
        <Logo size={32} />
        <p className="share-page__tagline">
          {modo === 'edicion' ? t('share.taglineEdit') : t('share.taglineRead')}
        </p>
        {modo === 'edicion' && <p className="share-page__hint">{t('share.editHint')}</p>}
        <AppEntryLink to="/registro" className="btn btn-secondary">
          {t('share.createAccount')}
        </AppEntryLink>
      </header>

      <main className="share-page__main">
        <h1>{viaje.nombre_viaje}</h1>
        <p>
          {viaje.destino} · {viaje.fecha_inicio?.slice(0, 10)} → {viaje.fecha_fin?.slice(0, 10)}
        </p>
        {viaje.descripcion && <p>{viaje.descripcion}</p>}

        <section className="share-page__map">
          <h2>{t('share.mapTitle')}</h2>
          <TravelMap markers={markers} height={320} connect />
        </section>

        <section>
          <h2>{t('share.daysTitle')}</h2>
          {viaje.dias?.map((dia) => (
            <article key={dia.id_dia} className="share-page__day">
              <h3>
                {t('common.day')} {dia.numero_dia} — {dia.fecha?.slice(0, 10)}
              </h3>
              {dia.eventos?.length ? (
                <ul>
                  {dia.eventos.map((evento) => (
                    <li key={evento.id_evento}>
                      <strong>{evento.titulo}</strong>
                      <span>{evento.fecha_hora?.replace('T', ' ').slice(0, 16)}</span>
                      {evento.atractivo && <small>{evento.atractivo.nombre}</small>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{t('share.emptyDay')}</p>
              )}
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
