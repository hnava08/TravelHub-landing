import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AnimatedAppCard from '../../components/app/AnimatedAppCard';
import AppCardImage from '../../components/app/AppCardImage';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import SearchField from '../../components/app/SearchField';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import {
  createRuta,
  deleteRuta,
  fetchAtractivos,
  fetchRutas,
  updateRuta,
} from '../../services/api';
import { canManageRutas } from '../../utils/appHelpers';

const ROUTE_TYPES = ['Cultural', 'Gastronomica', 'Naturaleza', 'Aventura', 'Mixta'];

const emptyForm = {
  nombre: '',
  descripcion: '',
  tipo_ruta: 'Cultural',
  destino: '',
  duracion_dias: '',
  oficial: true,
  paradas: [],
};

export default function RutasPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const manager = canManageRutas(user?.rol);
  const canEditRuta = (ruta) =>
    user?.rol === 'admin' || Number(ruta.id_usuario) === Number(user?.id_usuario);
  const routeTypeLabel = (tipo) => t(`rutas.types.${tipo}`) || tipo;

  const [rutas, setRutas] = useState([]);
  const [atractivos, setAtractivos] = useState([]);
  const [filters, setFilters] = useState({ buscar: '', tipo_ruta: '', destino: '' });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters };
      if (manager) params.gestion = '1';
      const data = await fetchRutas(params);
      setRutas(data.rutas ?? []);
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
        const params = { ...filters };
        if (manager) params.gestion = '1';
        const [rutasData, atrData] = await Promise.all([
          fetchRutas(params),
          manager ? fetchAtractivos() : Promise.resolve({ atractivos: [] }),
        ]);
        if (!active) return;
        setRutas(rutasData.rutas ?? []);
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
  }, [filters, manager]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const toggleParada = (idAtractivo) => {
    setForm((prev) => {
      const exists = prev.paradas.find((p) => p.id_atractivo === idAtractivo);
      if (exists) {
        return {
          ...prev,
          paradas: prev.paradas
            .filter((p) => p.id_atractivo !== idAtractivo)
            .map((p, index) => ({ ...p, orden: index + 1 })),
        };
      }
      return {
        ...prev,
        paradas: [
          ...prev.paradas,
          { id_atractivo: idAtractivo, orden: prev.paradas.length + 1, dia_sugerido: prev.paradas.length + 1 },
        ],
      };
    });
  };

  const handleEdit = (ruta) => {
    setEditingId(ruta.id_ruta);
    setForm({
      nombre: ruta.nombre ?? '',
      descripcion: ruta.descripcion ?? '',
      tipo_ruta: ruta.tipo_ruta ?? 'Cultural',
      destino: ruta.destino ?? '',
      duracion_dias: ruta.duracion_dias ?? '',
      oficial: Boolean(ruta.oficial),
      paradas: (ruta.atractivos ?? []).map((a, index) => ({
        id_atractivo: a.id_atractivo,
        orden: a.pivot?.orden ?? index + 1,
        dia_sugerido: a.pivot?.dia_sugerido ?? index + 1,
      })),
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
        duracion_dias: form.duracion_dias ? Number(form.duracion_dias) : null,
        paradas: form.paradas,
      };
      if (editingId) {
        await updateRuta(editingId, payload);
      } else {
        await createRuta(payload);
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
    if (!window.confirm(t('rutas.confirmDeactivate'))) return;
    try {
      await deleteRuta(id);
      setRutas((prev) => prev.filter((r) => r.id_ruta !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AppPage>
      <AppPageHeader
        label={t('rutas.label')}
        title={t('rutas.title')}
        subtitle={manager ? t('rutas.subtitleMgmt') : t('rutas.subtitleBrowse')}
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
            {showForm && !editingId ? t('common.cancel') : t('rutas.newBtn')}
          </button>
        </div>
      )}

      <motion.div
        className="app-filters"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <SearchField
          id="rutas-buscar"
          placeholder={t('rutas.search')}
          value={filters.buscar}
          onChange={(e) => setFilters((f) => ({ ...f, buscar: e.target.value }))}
        />
        <select
          value={filters.tipo_ruta}
          onChange={(e) => setFilters((f) => ({ ...f, tipo_ruta: e.target.value }))}
        >
          <option value="">{t('forms.allTypes')}</option>
          {ROUTE_TYPES.map((tipo) => (
            <option key={tipo} value={tipo}>
              {routeTypeLabel(tipo)}
            </option>
          ))}
        </select>
        <input
          placeholder={t('forms.destination')}
          value={filters.destino}
          onChange={(e) => setFilters((f) => ({ ...f, destino: e.target.value }))}
        />
      </motion.div>

      <AppAlert message={error} />

      {showForm && manager && (
        <form className="app-form app-form--wide" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <h3 className="app-section-title">
            {editingId ? t('rutas.editFormTitle') : t('rutas.newFormTitle')}
          </h3>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="nombre">{t('forms.name')}</label>
              <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
            </div>
            <div className="app-form__group">
              <label htmlFor="destino">{t('forms.destination')}</label>
              <input id="destino" name="destino" value={form.destino} onChange={handleChange} required />
            </div>
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="tipo_ruta">{t('forms.type')}</label>
              <select id="tipo_ruta" name="tipo_ruta" value={form.tipo_ruta} onChange={handleChange}>
                {ROUTE_TYPES.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {routeTypeLabel(tipo)}
                  </option>
                ))}
              </select>
            </div>
            <div className="app-form__group">
              <label htmlFor="duracion_dias">{t('forms.durationDays')}</label>
              <input
                id="duracion_dias"
                name="duracion_dias"
                type="number"
                value={form.duracion_dias}
                onChange={handleChange}
              />
            </div>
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
          <div className="app-form__group">
            <label>
              <input type="checkbox" name="oficial" checked={form.oficial} onChange={handleChange} />{' '}
              {t('forms.officialRoute')}
            </label>
          </div>
          <div className="app-form__group">
            <label>{t('forms.routeStops')}</label>
            <div className="app-paradas">
              {atractivos.map((a) => {
                const selected = form.paradas.some((p) => p.id_atractivo === a.id_atractivo);
                return (
                  <label key={a.id_atractivo} className="app-paradas__item">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleParada(a.id_atractivo)}
                    />
                    {a.nombre} <small>({a.zona})</small>
                  </label>
                );
              })}
            </div>
          </div>
          <div className="app-card__actions">
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('common.saving')
                : editingId
                  ? t('common.saveChanges')
                  : t('rutas.publishBtn')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      {loading && <AppSkeleton rows={3} />}

      {!loading && rutas.length === 0 && (
        <AppEmpty
          icon="map"
          title={t('rutas.emptyTitle')}
          text={manager ? t('rutas.emptyMgmt') : t('rutas.emptyText')}
        />
      )}

      {!loading && rutas.length > 0 && (
        <ul className="app-grid">
          {rutas.map((ruta, index) => (
            <AnimatedAppCard key={ruta.id_ruta} index={index}>
              <AppCardImage item={ruta} kind="ruta" alt={ruta.nombre} />
              <h3>{ruta.nombre}</h3>
              <div className="app-card__meta">
                <span className="app-badge">{routeTypeLabel(ruta.tipo_ruta)}</span>
                <span className="app-badge">{ruta.destino}</span>
                {ruta.oficial && <span className="app-badge">{t('badges.official')}</span>}
                {ruta.duracion_dias && (
                  <span className="app-badge">{t('badges.daysCount', { n: ruta.duracion_dias })}</span>
                )}
                {!ruta.activo && manager && <span className="app-badge">{t('badges.inactiveF')}</span>}
              </div>
              <p>
                {ruta.descripcion?.slice(0, 140)}
                {ruta.descripcion?.length > 140 ? '…' : ''}
              </p>
              {ruta.atractivos?.length > 0 && (
                <p>
                  <small>{t('rutas.stopsCount', { count: ruta.atractivos.length })}</small>
                </p>
              )}
              <div className="app-card__actions">
                <Link to={`/app/rutas/${ruta.id_ruta}`} className="btn btn-secondary">
                  {t('rutas.exploreRoute')}
                </Link>
                {manager && canEditRuta(ruta) && (
                  <>
                    <button type="button" className="btn btn-secondary" onClick={() => handleEdit(ruta)}>
                      {t('common.edit')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleDelete(ruta.id_ruta)}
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
    </AppPage>
  );
}
