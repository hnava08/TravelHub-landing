import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { APP_ENTRY_TAB } from '../utils/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import Logo from '../components/Logo';
import AppIcon from '../components/app/AppIcon';
import ErrorBoundary from '../components/app/ErrorBoundary';
import { AppBackground } from '../components/app/AppPage';
import PlanTitle from '../components/app/PlanTitle';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { usePlan } from '../hooks/usePlan';
import { getNavItemsForRole, getRolePanelLabel } from '../utils/appHelpers';
import { getPlanCheckoutPath, getUpgradePlans } from '../utils/planStorage';
import './AppLayout.css';

function SidebarLink({ item, onNavigate }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `app-shell__link${isActive ? ' app-shell__link--active' : ''}`
      }
    >
      <span className="app-shell__link-icon" aria-hidden="true">
        <AppIcon name={item.icon} size={18} />
      </span>
      <span className="app-shell__link-text">{item.label}</span>
    </NavLink>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { locale, setLanguage, t } = useI18n();
  const { planId } = usePlan();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const navItems = getNavItemsForRole(user?.rol, t);
  const panelLabel = getRolePanelLabel(user?.rol, t);
  const upgradePlans = getUpgradePlans(planId);
  const nextPlanId = upgradePlans[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <AppBackground />

      <motion.aside
        className={`app-shell__sidebar${menuOpen ? ' app-shell__sidebar--open' : ''}`}
        initial={shouldReduceMotion ? false : { x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.a
          href="/"
          className="app-shell__brand"
          {...APP_ENTRY_TAB}
          aria-label={t('nav.backToLanding')}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
        >
          <Logo size={34} />
        </motion.a>

        <nav className="app-shell__nav" aria-label={panelLabel}>
          {navItems.map((item) => (
            <SidebarLink key={item.to} item={item} onNavigate={closeMenu} />
          ))}
        </nav>

        <div className="app-shell__footer">
          <div className="app-shell__lang">
            <button
              type="button"
              className={locale === 'es' ? 'active' : ''}
              onClick={() => setLanguage('es')}
            >
              ES
            </button>
            <button
              type="button"
              className={locale === 'en' ? 'active' : ''}
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
          </div>

          <div className="app-shell__profile">
            <span className="app-shell__avatar" aria-hidden="true">
              {user?.nombre?.[0]}
              {user?.apellido?.[0]}
            </span>
            <div className="app-shell__profile-body">
              <p className="app-shell__profile-name">
                {user?.nombre} {user?.apellido}
              </p>
              <PlanTitle planId={planId} size="sm" />
            </div>
          </div>

          {nextPlanId && (
            <Link
              to={getPlanCheckoutPath(nextPlanId)}
              className="app-shell__upgrade-btn"
              onClick={closeMenu}
            >
              <AppIcon name="card" size={16} />
              {t('plans.payWithCard')}
            </Link>
          )}

          <motion.button
            type="button"
            className="btn btn-secondary app-shell__logout"
            onClick={handleLogout}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            <AppIcon name="logout" size={16} />
            {t('common.logout')}
          </motion.button>
        </div>
      </motion.aside>

      {menuOpen && (
        <button
          type="button"
          className="app-shell__backdrop"
          aria-label={t('common.closeMenu')}
          onClick={closeMenu}
        />
      )}

      <div className="app-shell__main">
        <header className="app-shell__topbar">
          <button
            type="button"
            className={`app-shell__menu-btn${menuOpen ? ' app-shell__menu-btn--open' : ''}`}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t('common.closeMenu') : t('common.openMenu')}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
          <span className="app-shell__topbar-title">{panelLabel}</span>
          <button
            type="button"
            className="app-shell__topbar-logout"
            onClick={handleLogout}
          >
            <AppIcon name="logout" aria-hidden="true" size={16} />
            <span>{t('common.logout')}</span>
          </button>
        </header>

        <div className="app-shell__content">
          <div className="app-shell__page">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );
}
