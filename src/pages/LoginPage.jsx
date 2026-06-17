import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import LangToggle from '../components/LangToggle';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import './AuthPages.css';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ correo: '', contrasena: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from || '/app';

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
    setLoading(true);
    setError('');

    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || t('auth.loginError'));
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
        <h1>{t('auth.loginTitle')}</h1>
        <p className="auth-card__subtitle">{t('auth.loginSubtitle')}</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}

          <div className="auth-form__group">
            <label htmlFor="correo">{t('auth.email')}</label>
            <input
              id="correo"
              name="correo"
              type="email"
              value={form.correo}
              onChange={handleChange}
              placeholder="tu@correo.com"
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
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary auth-form__submit" disabled={loading}>
            {loading ? t('auth.loginLoading') : t('auth.loginBtn')}
          </button>
        </form>

        <p className="auth-card__footer">
          {t('auth.noAccount')} <Link to="/registro">{t('auth.registerLink')}</Link>
        </p>
        <p className="auth-card__footer auth-card__footer--muted">
          <Link to="/">{t('auth.backToSite')}</Link>
        </p>
      </div>
    </div>
  );
}
