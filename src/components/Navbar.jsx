import { useEffect, useState } from 'react';
import Logo from './Logo';
import MagneticButton from './MagneticButton';
import { scrollToSection } from '../utils/navigation';
import './Navbar.css';

const navLinks = [
  { href: '#problema', label: 'Problema' },
  { href: '#funcionalidades', label: 'Funcionalidades' },
  { href: '#precios', label: 'Precios' },
  { href: '#testimonios', label: 'Testimonios' },
  { href: '#registro', label: 'Registro' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <a
          href="#inicio"
          className="navbar__brand"
          aria-label="TravelHub inicio"
          onClick={(event) => scrollToSection(event, '#inicio')}
        >
          <Logo size={38} />
        </a>

        <button
          type="button"
          className={`navbar__toggle ${menuOpen ? 'navbar__toggle--open' : ''}`}
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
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
                <a href={link.href} onClick={(event) => scrollToSection(event, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <MagneticButton
            href="#registro"
            className="btn navbar__cta"
            onClick={(event) => scrollToSection(event, '#registro', { plan: 'freemium' })}
          >
            Prueba gratis
          </MagneticButton>
        </nav>
      </div>
    </header>
  );
}
