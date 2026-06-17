import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppPage, { AppAlert, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import AppIcon from '../../components/app/AppIcon';
import SearchField from '../../components/app/SearchField';
import TravelMap from '../../components/app/TravelMap';
import { useI18n } from '../../context/I18nContext';
import { fetchAtractivos } from '../../services/api';
import { formatPriceLabel } from '../../utils/currency';

export default function MapPage() {
  const { t } = useI18n();
  const [atractivos, setAtractivos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [zona, setZona] = useState('');
  const [categoria, setCategoria] = useState('');
  const [buscar, setBuscar] = useState('');
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (zona) params.zona = zona;
        if (categoria) params.categoria = categoria;
        if (buscar) params.buscar = buscar;
        const data = await fetchAtractivos(params);
        if (active) setAtractivos(data.atractivos ?? []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(load, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [zona, categoria, buscar]);

  const categorias = useMemo(
    () => [...new Set(atractivos.map((a) => a.categoria).filter(Boolean))].sort(),
    [atractivos],
  );

  const mappable = useMemo(
    () => atractivos.filter((a) => a.latitud != null && a.longitud != null),
    [atractivos],
  );

  const markers = useMemo(
    () =>
      mappable.map((a, index) => ({
        id: a.id_atractivo,
        lat: Number(a.latitud),
        lng: Number(a.longitud),
        label: a.nombre,
        category: a.categoria,
        meta: formatPriceLabel(a.costo_aprox, t) ?? a.zona,
        order: index + 1,
      })),
    [mappable, t],
  );

  return (
    <AppPage>
      <AppPageHeader
        label={t('map.label')}
        title={t('map.title')}
        subtitle={t('map.subtitle')}
      />

      <div className="app-filters app-filters--map">
        <SearchField
          id="map-buscar"
          placeholder={`${t('map.search')}…`}
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
        />
        <input
          placeholder={`${t('map.filterZone')}…`}
          value={zona}
          onChange={(e) => setZona(e.target.value)}
        />
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="">{t('map.allCategories')}</option>
          {categorias.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <AppAlert message={error} />
      {loading && <AppSkeleton rows={2} />}

      {!loading && (
        <div className="map-explorer">
          <aside className="map-explorer__list">
            <h2 className="app-section-title">
              <AppIcon name="pin" size={18} /> {t('map.listTitle')} ({mappable.length})
            </h2>
            {mappable.length === 0 ? (
              <p className="app-hint">{t('map.noCoords')}</p>
            ) : (
              <ul>
                {mappable.map((a, index) => (
                  <li key={a.id_atractivo}>
                    <button
                      type="button"
                      className={`map-explorer__item${String(activeId) === String(a.id_atractivo) ? ' active' : ''}`}
                      onClick={() => setActiveId(a.id_atractivo)}
                    >
                      <span className="map-explorer__num">{index + 1}</span>
                      <span>
                        <strong>{a.nombre}</strong>
                        <small>
                          {a.categoria}
                          {a.zona ? ` · ${a.zona}` : ''}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/app/atractivos" className="btn btn-secondary map-explorer__link">
              {t('map.viewCatalog')}
            </Link>
          </aside>

          <div className="map-explorer__map">
            <TravelMap
              markers={markers}
              height={520}
              connect
              activeId={activeId}
              onMarkerSelect={setActiveId}
            />
            <p className="app-hint map-explorer__hint">{t('map.interactiveHint')}</p>
          </div>
        </div>
      )}
    </AppPage>
  );
}
