import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AnimatedAppCard from '../../components/app/AnimatedAppCard';
import AppCardImage from '../../components/app/AppCardImage';
import AppIcon from '../../components/app/AppIcon';
import AppPage, { AppAlert, AppEmpty, AppPageHeader, AppSkeleton } from '../../components/app/AppPage';
import PageContext from '../../components/app/PageContext';
import SearchField from '../../components/app/SearchField';
import { useAuth } from '../../context/AuthContext';
import {
  createAtractivo,
  deleteAtractivo,
  fetchAtractivos,
  updateAtractivo,
} from '../../services/api';
import { canManageCatalog } from '../../utils/appHelpers';
import { bobToUsdInput, formatPriceLabel, usdToBob } from '../../utils/currency';
import { useI18n } from '../../context/I18nContext';

const emptyForm = {
  nombre: '',
  categoria: '',
  zona: '',
  descripcion: '',
  latitud: '',
  longitud: '',
  costo_aprox: '',
  duracion_minutos: '',
  horario_apertura: '',
  horario_cierre: '',
  verificado: false,
};

export default function AtractivosPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const manager = canManageCatalog(user?.rol);
  const canVerify = ['dmo', 'admin'].includes(user?.rol);

  const [atractivos, setAtractivos] = useState([]);
  const [filters, setFilters] = useState({
    buscar: '',
    categoria: '',
    zona: '',
    presupuesto_max: '',
    duracion_max: '',
  });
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
      if (params.presupuesto_max) {
        params.presupuesto_max = usdToBob(Number(params.presupuesto_max));
      }
      if (manager) params.gestion = '1';
      const data = await fetchAtractivos(params);
      setAtractivos(data.atractivos ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleEdit = (atractivo) => {
    setEditingId(atractivo.id_atractivo);
    setForm({
      nombre: atractivo.nombre ?? '',
      categoria: atractivo.categoria ?? '',
      zona: atractivo.zona ?? '',
      descripcion: atractivo.descripcion ?? '',
      latitud: atractivo.latitud ?? '',
      longitud: atractivo.longitud ?? '',
      costo_aprox: atractivo.costo_aprox != null ? bobToUsdInput(atractivo.costo_aprox) : '',
      duracion_minutos: atractivo.duracion_minutos ?? '',
      horario_apertura: atractivo.horario_apertura ?? '',
      horario_cierre: atractivo.horario_cierre ?? '',
      verificado: Boolean(atractivo.verificado),
    });
    setShowForm(true);
  };

  const buildPayload = () => ({
    nombre: form.nombre,
    categoria: form.categoria,
    zona: form.zona,
    descripcion: form.descripcion || null,
    latitud: form.latitud !== '' ? Number(form.latitud) : null,
    longitud: form.longitud !== '' ? Number(form.longitud) : null,
    costo_aprox: form.costo_aprox !== '' ? usdToBob(Number(form.costo_aprox)) : null,
    duracion_minutos: form.duracion_minutos !== '' ? Number(form.duracion_minutos) : null,
    horario_apertura: form.horario_apertura || null,
    horario_cierre: form.horario_cierre || null,
    ...(canVerify ? { verificado: form.verificado } : {}),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await updateAtractivo(editingId, payload);
      } else {
        await createAtractivo(payload);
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
    if (!window.confirm(t('atractivos.confirmDeactivate'))) return;
    try {
      await deleteAtractivo(id);
      setAtractivos((prev) => prev.filter((a) => a.id_atractivo !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const categorias = [...new Set(atractivos.map((a) => a.categoria).filter(Boolean))];

  return (
    <AppPage>
      <AppPageHeader
        label={t('atractivos.label')}
        title={t('atractivos.title')}
        subtitle={manager ? t('atractivos.subtitleMgmt') : t('atractivos.subtitleBrowse')}
        icon="landmark"
      />

      <PageContext
        icon="pin"
        accent="gold"
        title={t('atractivos.contextTitle')}
        text={t('atractivos.contextText')}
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
            {showForm && !editingId ? t('common.cancel') : t('atractivos.newBtn')}
          </button>
        </div>
      )}

      <motion.div
        className="app-filters"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <SearchField
          id="atractivos-buscar"
          placeholder={t('atractivos.search')}
          value={filters.buscar}
          onChange={(e) => setFilters((f) => ({ ...f, buscar: e.target.value }))}
        />
        <select
          value={filters.categoria}
          onChange={(e) => setFilters((f) => ({ ...f, categoria: e.target.value }))}
        >
          <option value="">{t('atractivos.allCategories')}</option>
          {categorias.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          placeholder={t('atractivos.zone')}
          value={filters.zona}
          onChange={(e) => setFilters((f) => ({ ...f, zona: e.target.value }))}
        />
        <input
          placeholder={t('app.budgetMax')}
          type="number"
          value={filters.presupuesto_max}
          onChange={(e) => setFilters((f) => ({ ...f, presupuesto_max: e.target.value }))}
        />
        <input
          placeholder={t('app.durationMax')}
          type="number"
          value={filters.duracion_max}
          onChange={(e) => setFilters((f) => ({ ...f, duracion_max: e.target.value }))}
        />
      </motion.div>

      <AppAlert message={error} />

      {showForm && manager && (
        <form className="app-form" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
          <h3 className="app-section-title">
            {editingId ? t('atractivos.editFormTitle') : t('atractivos.newFormTitle')}
          </h3>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="nombre">{t('forms.name')}</label>
              <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
            </div>
            <div className="app-form__group">
              <label htmlFor="categoria">{t('forms.category')}</label>
              <input
                id="categoria"
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="app-form__group">
            <label htmlFor="zona">{t('forms.zone')}</label>
            <input id="zona" name="zona" value={form.zona} onChange={handleChange} required />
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
              <label htmlFor="latitud">{t('forms.latitude')}</label>
              <input
                id="latitud"
                name="latitud"
                type="number"
                step="any"
                value={form.latitud}
                onChange={handleChange}
              />
            </div>
            <div className="app-form__group">
              <label htmlFor="longitud">{t('forms.longitude')}</label>
              <input
                id="longitud"
                name="longitud"
                type="number"
                step="any"
                value={form.longitud}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="costo_aprox">{t('forms.approxCost')}</label>
              <input
                id="costo_aprox"
                name="costo_aprox"
                type="number"
                step="0.01"
                value={form.costo_aprox}
                onChange={handleChange}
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
              <label htmlFor="horario_apertura">{t('atractivos.scheduleOpen')}</label>
              <input
                id="horario_apertura"
                name="horario_apertura"
                placeholder="09:00"
                value={form.horario_apertura}
                onChange={handleChange}
              />
            </div>
            <div className="app-form__group">
              <label htmlFor="horario_cierre">{t('atractivos.scheduleClose')}</label>
              <input
                id="horario_cierre"
                name="horario_cierre"
                placeholder="18:00"
                value={form.horario_cierre}
                onChange={handleChange}
              />
            </div>
          </div>
          {canVerify && (
            <div className="app-form__group">
              <label>
                <input
                  type="checkbox"
                  name="verificado"
                  checked={form.verificado}
                  onChange={handleChange}
                />{' '}
                {t('forms.markVerified')}
              </label>
            </div>
          )}
          <div className="app-card__actions">
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('common.saving')
                : editingId
                  ? t('common.saveChanges')
                  : t('atractivos.publishBtn')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      {loading && <AppSkeleton rows={4} />}

      {!loading && atractivos.length === 0 && (
        <AppEmpty icon="pin" title={t('atractivos.emptyTitle')} text={t('atractivos.emptyText')} />
      )}

      {!loading && atractivos.length > 0 && (
        <ul className="app-grid">
          {atractivos.map((a, index) => {
            const priceLabel = formatPriceLabel(a.costo_aprox, t);
            return (
            <AnimatedAppCard key={a.id_atractivo} index={index}>
              <AppCardImage item={a} kind="atractivo" alt={a.nombre} />
              <h3>{a.nombre}</h3>
              <div className="app-card__meta">
                {a.categoria && <span className="app-badge">{a.categoria}</span>}
                {a.zona && <span className="app-badge">{a.zona}</span>}
                {a.verificado ? (
                  <span className="app-badge app-badge--verified">
                    <AppIcon name="check" size={12} /> {t('atractivos.verified')}
                  </span>
                ) : null}
                {manager && !a.activo && <span className="app-badge">{t('badges.inactive')}</span>}
              </div>
              <p>
                {a.descripcion?.slice(0, 120)}
                {a.descripcion?.length > 120 ? '…' : ''}
              </p>
              {(priceLabel || a.horario_apertura || a.horario_cierre) && (
                <div className="app-card__details">
                  {priceLabel && <small>{priceLabel}</small>}
                  {(a.horario_apertura || a.horario_cierre) && (
                    <small>
                      {t('app.schedule')}: {a.horario_apertura || '—'} – {a.horario_cierre || '—'}
                    </small>
                  )}
                </div>
              )}
              {manager && (
                <div className="app-card__actions">
                  <button type="button" className="btn btn-secondary" onClick={() => handleEdit(a)}>
                    {t('common.edit')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleDelete(a.id_atractivo)}
                  >
                    {t('common.deactivate')}
                  </button>
                </div>
              )}
            </AnimatedAppCard>
            );
          })}
        </ul>
      )}
    </AppPage>
  );
}
