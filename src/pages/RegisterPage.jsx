import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo';
import LangToggle from '../components/LangToggle';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { PLAN_IDS, PLAN_NAMES, getStoredPlan, persistPlan, rolFromPlan } from '../utils/planStorage';
import PlanTitle from '../components/app/PlanTitle';
import './AuthPages.css';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedPlan, setSelectedPlan] = useState(() => {
    const plan = searchParams.get('plan') || getStoredPlan() || '';
    if (plan && PLAN_NAMES[plan]) persistPlan(plan);
    return plan;
  });
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    contrasena: '',
    confirmar: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedPlan) {
      setError(t('plans.selectPlanRequired'));
      return;
    }

    if (selectedPlan === 'enterprise') {
      setError(t('plans.enterpriseRegisterHint'));
      return;
    }

    if (form.contrasena !== form.confirmar) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register({
        nombre: form.nombre,
        apellido: form.apellido,
        correo: form.correo,
        contrasena: form.contrasena,
        rol: rolFromPlan(selectedPlan),
      });
      persistPlan(selectedPlan);
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message || t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <LangToggle />
      <div className="auth-card">
        <Link to="/" className="auth-card__brand">
          <Logo size={40} />
        </Link>
        <h1>{t('auth.registerTitle')}</h1>
        <p className="auth-card__subtitle">{t('auth.registerSubtitle')}</p>

        <fieldset className="auth-plan-picker">
          <legend>{t('plans.pickPlan')}</legend>
          <div className="auth-plan-picker__grid">
            {PLAN_IDS.filter((id) => id !== 'enterprise').map((planId) => (
              <label key={planId} className={`auth-plan-picker__option${selectedPlan === planId ? ' auth-plan-picker__option--active' : ''}`}>
                <input
                  type="radio"
                  name="plan"
                  value={planId}
                  checked={selectedPlan === planId}
                  onChange={() => {
                    setSelectedPlan(planId);
                    persistPlan(planId);
                    if (error) setError('');
                  }}
                />
                <PlanTitle planId={planId} size="sm" />
              </label>
            ))}
          </div>
          <p className="auth-plan-picker__enterprise">
            {t('plans.enterpriseNote')}{' '}
            <Link to="/#contacto">{t('plans.contactSales')}</Link>
          </p>
        </fieldset>

        {selectedPlan && PLAN_NAMES[selectedPlan] && (
          <div className="auth-card__plan-badge">
            <span>{t('auth.selectedPlan')}</span>
            <PlanTitle planId={selectedPlan} size="sm" />
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}

          <div className="auth-form__row">
            <div className="auth-form__group">
              <label htmlFor="nombre">{t('auth.firstName')}</label>
              <input
                id="nombre"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>
            <div className="auth-form__group">
              <label htmlFor="apellido">{t('auth.lastName')}</label>
              <input
                id="apellido"
                name="apellido"
                value={form.apellido}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-form__group">
            <label htmlFor="correo">{t('auth.email')}</label>
            <input
              id="correo"
              name="correo"
              type="email"
              value={form.correo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-form__group">
            <label htmlFor="contrasena">{t('auth.password')}</label>
            <input
              id="contrasena"
              name="contrasena"
              type="password"
              value={form.contrasena}
              onChange={handleChange}
              minLength={4}
              required
            />
          </div>

          <div className="auth-form__group">
            <label htmlFor="confirmar">{t('auth.confirmPassword')}</label>
            <input
              id="confirmar"
              name="confirmar"
              type="password"
              value={form.confirmar}
              onChange={handleChange}
              minLength={4}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary auth-form__submit" disabled={loading}>
            {loading ? t('auth.registerLoading') : t('auth.registerBtn')}
          </button>
        </form>

        <p className="auth-card__footer">
          {t('auth.hasAccount')} <Link to="/login">{t('auth.loginLink')}</Link>
        </p>
        <p className="auth-card__footer auth-card__footer--muted">
          <Link to="/">{t('auth.backToSite')}</Link>
        </p>
      </div>
    </div>
  );
}
