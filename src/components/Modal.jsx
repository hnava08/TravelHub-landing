import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { modalContent, modalOverlay } from '../motion/variants';
import { siteImages } from '../config/siteImages';
import './Modal.css';

export default function Modal({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);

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
      {isOpen && (
        <motion.div
          className="modal__overlay"
          role="presentation"
          onClick={onClose}
          variants={modalOverlay}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.dialog
            className="modal__dialog"
            open
            aria-labelledby="modal-title"
            aria-describedby="modal-desc"
            onClick={(event) => event.stopPropagation()}
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button
              ref={closeButtonRef}
              type="button"
              className="modal__close"
              aria-label="Cerrar modal"
              onClick={onClose}
            >
              ×
            </button>
            <figure className="modal__figure">
              <img
                src={siteImages.modal}
                alt="Viajero registrado exitosamente en TravelHub"
                width={600}
                height={320}
              />
            </figure>
            <h2 id="modal-title" className="modal__title">
              ¡Registro recibido!
            </h2>
            <p id="modal-desc" className="modal__text">
              Gracias por unirte a TravelHub. Te enviaremos acceso a tu prueba gratis
              en las próximas horas. Revisa tu bandeja de entrada.
            </p>
            <button type="button" className="btn btn-primary modal__btn" onClick={onClose}>
              Entendido
            </button>
          </motion.dialog>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
