import { motion } from 'framer-motion';
import { useI18n } from '../context/I18nContext';
import { useEffect, useState } from 'react';
import Modal from './Modal';
import Footer from './Footer';
import MagneticButton from './MagneticButton';
import Reveal from './Reveal';
import { siteImages } from '../config/siteImages';
import './ContactForm.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

import { PLAN_NAMES, PLAN_ROLES, saveLead } from '../utils/planStorage';

function formatPlanLabel(planId) {
  if (!planId || !PLAN_NAMES[planId]) return '';
  return `${PLAN_NAMES[planId]} · ${PLAN_ROLES[planId]}`;
}

const initialForm = {
  nombre: '',
  email: '',
  plan: '',
  mensaje: '',
};

function consumeStoredPlan() {
  try {
    const stored = sessionStorage.getItem('travelhub-selected-plan');
    if (stored && PLAN_NAMES[stored]) {
      sessionStorage.removeItem('travelhub-selected-plan');
      return stored;
    }
  } catch {
    /* sessionStorage unavailable */
  }
  return '';
}

let bootstrappedPlan;

function getBootstrappedPlan() {
  if (bootstrappedPlan === undefined) {
    bootstrappedPlan = consumeStoredPlan();
  }
  return bootstrappedPlan;
}

export default function ContactForm() {
  const { t } = useI18n();
  const contact = t('landing.contact');
  const [form, setForm] = useState(() => {
    const planId = getBootstrappedPlan();
    return planId ? { ...initialForm, plan: planId } : initialForm;
  });
  const [errors, setErrors] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlanLabel, setSelectedPlanLabel] = useState(() => {
    const planId = getBootstrappedPlan();
    return planId ? formatPlanLabel(planId) : '';
  });

  useEffect(() => {
    const onPlanSelect = (event) => {
      const planId = event.detail.plan;
      if (!planId || !PLAN_NAMES[planId]) return;
      setForm((prev) => ({ ...prev, plan: planId }));
      setSelectedPlanLabel(formatPlanLabel(planId));
      setErrors((prev) => ({ ...prev, plan: '' }));
    };

    window.addEventListener('travelhub:select-plan', onPlanSelect);
    return () => window.removeEventListener('travelhub:select-plan', onPlanSelect);
  }, []);

  const validate = () => {
    const newErrors = {};

    if (!form.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio.';
    }

    if (!form.email.trim()) {
      newErrors.email = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      newErrors.email = 'Ingresa un correo electrónico válido.';
    }

    if (!form.plan) {
      newErrors.plan = 'Selecciona un plan de interés.';
    }

    return newErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === 'plan') {
      setSelectedPlanLabel(formatPlanLabel(value) || '');
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    saveLead({
      nombre: form.nombre.trim(),
      email: form.email.trim(),
      plan: form.plan,
      mensaje: form.mensaje.trim(),
    });

    setForm(initialForm);
    setSelectedPlanLabel('');
    setErrors({});
    setModalOpen(true);
  };

  return (
    <>
      <section className="contact" id="contacto">
        <div className="contact__glow" aria-hidden="true" />
        <div className="container contact__grid">
          <Reveal className="contact__info" direction="left">
            <span className="section-label">{contact.sectionLabel}</span>
            <h2 className="section-title">{contact.title}</h2>
            <p className="section-subtitle">{contact.subtitle}</p>
            <figure className="contact__figure">
              <img
                src={siteImages.registro}
                alt="Horizonte urbano de destino turístico al atardecer"
                width={600}
                height={400}
                loading="lazy"
              />
            </figure>
          </Reveal>

          <Reveal direction="right" delay={0.1}>
            <motion.form
              className={`contact__form ${selectedPlanLabel ? 'contact__form--highlighted' : ''}`}
              onSubmit={handleSubmit}
              noValidate
              animate={
                Object.keys(errors).length > 0
                  ? { x: [0, -10, 10, -8, 8, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.45 }}
            >
              {selectedPlanLabel && (
                <motion.p
                  className="contact__plan-badge"
                  initial={{ scale: 0.9, y: -8 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  Plan seleccionado: <strong>{selectedPlanLabel}</strong>
                </motion.p>
              )}

              <div className={`form-group ${errors.nombre ? 'form-group--error' : ''}`}>
                <label htmlFor="nombre">Nombre completo *</label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="Ej. Harold Chuvé"
                  aria-invalid={Boolean(errors.nombre)}
                  aria-describedby={errors.nombre ? 'nombre-error' : undefined}
                />
                {errors.nombre && (
                  <span id="nombre-error" className="form-error" role="alert">
                    {errors.nombre}
                  </span>
                )}
              </div>

              <div className={`form-group ${errors.email ? 'form-group--error' : ''}`}>
                <label htmlFor="email">Correo electrónico *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="tu@correo.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <span id="email-error" className="form-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className={`form-group ${errors.plan ? 'form-group--error' : ''}`}>
                <label htmlFor="plan">Plan de interés *</label>
                <select
                  id="plan"
                  name="plan"
                  value={form.plan}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.plan)}
                  aria-describedby={errors.plan ? 'plan-error' : undefined}
                >
                  <option value="">Selecciona un plan</option>
                  <option value="freemium">Freemium · Turista</option>
                  <option value="pro">Pro · Operador local</option>
                  <option value="enterprise">Enterprise · DMO</option>
                </select>
                {errors.plan && (
                  <span id="plan-error" className="form-error" role="alert">
                    {errors.plan}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="mensaje">Mensaje (opcional)</label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  value={form.mensaje}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Cuéntanos sobre tu destino o tipo de viaje..."
                />
              </div>

              <MagneticButton type="submit" className="btn btn-primary contact__submit">
                Solicitar acceso gratuito
              </MagneticButton>
            </motion.form>
          </Reveal>
        </div>
      </section>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      <Footer />
    </>
  );
}
