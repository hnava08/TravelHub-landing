import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppEntryLink from './AppEntryLink';
import Logo from './Logo';
import LangToggle from './LangToggle';
import { useI18n } from '../context/I18nContext';
import { scrollToSection } from '../utils/navigation';
import './Navbar.css';

export default function Navbar() {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navLinks = [
    { href: '#problema', label: t('nav.problem') },
    { href: '#funcionalidades', label: t('nav.features') },
    { href: '#precios', label: t('nav.pricing') },
    { href: '#testimonios', label: t('nav.testimonials') },
    { href: '#contacto', label: t('nav.contact') },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand" aria-label="TravelHub" onClick={closeMenu}>
          <Logo size={38} />
        </Link>

        <button
          type="button"
          className={`navbar__toggle ${menuOpen ? 'navbar__toggle--open' : ''}`}
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          aria-label={menuOpen ? t('common.closeMenu') : t('common.openMenu')}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="nav-menu"
          className={`navbar__menu ${menuOpen ? 'navbar__menu--open' : ''}`}
        >
          <ul className="navbar__links">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(event) => {
                    scrollToSection(event, link.href);
                    closeMenu();
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="navbar__actions">
            <LangToggle />
            <AppEntryLink to="/login" className="navbar__link-auth" onClick={closeMenu}>
              {t('nav.login')}
            </AppEntryLink>
            <AppEntryLink to="/registro" className="btn navbar__cta" onClick={closeMenu}>
              {t('nav.register')}
            </AppEntryLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
