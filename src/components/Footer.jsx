import { useState } from 'react';
import AppEntryLink from './AppEntryLink';
import Logo from './Logo';
import LegalModal from './LegalModal';
import './Footer.css';

const legalLinks = [
  { id: 'terms', label: 'Términos de uso' },
  { id: 'privacy', label: 'Política de privacidad' },
  { id: 'cookies', label: 'Política de cookies' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [legalOpen, setLegalOpen] = useState(null);

  const openLegal = (type) => setLegalOpen(type);
  const closeLegal = () => setLegalOpen(null);

  return (
    <>
      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <Logo size={42} className="logo--footer" />
            <p>
              TravelHub — Plataforma SaaS para itinerarios turísticos unificados.
              Proyecto académico · Programación Web II · UNIVALLE Santa Cruz.
            </p>
          </div>

          <nav className="footer__nav" aria-label="Enlaces legales">
            <h3>Legal</h3>
            <ul>
              {legalLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    className="footer__link"
                    onClick={() => openLegal(link.id)}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer__nav" aria-label="Enlaces del sitio">
            <h3>Sitio</h3>
            <ul>
              <li><a href="#funcionalidades">Funcionalidades</a></li>
              <li><a href="#precios">Precios</a></li>
              <li><AppEntryLink to="/login">Iniciar sesión</AppEntryLink></li>
              <li><AppEntryLink to="/registro">Registrarse</AppEntryLink></li>
              <li><a href="#contacto">Contacto</a></li>
            </ul>
          </nav>
        </div>

        <div className="footer__bottom">
          <div className="container">
            <p>&copy; {currentYear} TravelHub. Todos los derechos reservados.</p>
            <p>Harold Chuvé · Victor Manrique · Mauricio Urioste</p>
          </div>
        </div>
      </footer>

      <LegalModal type={legalOpen} isOpen={Boolean(legalOpen)} onClose={closeLegal} />
    </>
  );
}
