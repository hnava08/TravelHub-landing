import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { legalContent } from '../data/legalContent';
import { modalContent, modalOverlay } from '../motion/variants';
import './LegalModal.css';

export default function LegalModal({ type, isOpen, onClose }) {
  const closeButtonRef = useRef(null);
  const content = legalContent[type];

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && content && (
        <motion.div
          className="legal-modal__overlay"
          role="presentation"
          onClick={onClose}
          variants={modalOverlay}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.dialog
            className="legal-modal__dialog"
            open
            aria-labelledby="legal-modal-title"
            onClick={(event) => event.stopPropagation()}
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <header className="legal-modal__header">
              <h2 id="legal-modal-title">{content.title}</h2>
              <button
                ref={closeButtonRef}
                type="button"
                className="legal-modal__close"
                aria-label="Cerrar"
                onClick={onClose}
              >
                ×
              </button>
            </header>

            <div className="legal-modal__body">
              {content.sections.map((section) => (
                <section key={section.heading}>
                  <h3>{section.heading}</h3>
                  <p>{section.text}</p>
                </section>
              ))}
            </div>

            <footer className="legal-modal__footer">
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Cerrar
              </button>
            </footer>
          </motion.dialog>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
