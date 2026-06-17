import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useI18n } from '../../context/I18nContext';
import { fadeItem } from '../../motion/variants';

export default function AnimatedAppCard({
  as: Tag = 'li',
  children,
  className = '',
  to,
  index = 0,
  onClick,
}) {
  const navigate = useNavigate();
  const MotionTag = motion[Tag] ?? motion.li;

  const handleCardClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    if (to) navigate(to);
  };

  const cardProps = {
    className: `app-card${to ? ' app-card--clickable' : ''} ${className}`.trim(),
    variants: fadeItem,
    initial: 'hidden',
    animate: 'visible',
    transition: { delay: index * 0.06 },
    whileHover: { y: -6, scale: 1.01 },
    whileTap: { scale: 0.99 },
    style: { listStyle: 'none' },
    layout: !to,
  };

  const inner = (
    <>
      <motion.span
        className="app-card__shine"
        aria-hidden="true"
        initial={{ x: '-100%' }}
        whileHover={{ x: '200%' }}
        transition={{ duration: 0.55 }}
      />
      {children}
    </>
  );

  if (to) {
    return (
      <MotionTag
        {...cardProps}
        role="link"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardClick();
          }
        }}
      >
        {inner}
      </MotionTag>
    );
  }

  return (
    <MotionTag {...cardProps} onClick={onClick}>
      {inner}
    </MotionTag>
  );
}

export function AnimatedDay({ day, children, index }) {
  const { t } = useI18n();
  return (
    <motion.section
      className="app-day app-day--timeline"
      initial={{ opacity: 1, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
    >
      <div className="app-day__marker">
        <motion.span
          className="app-day__dot"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: index * 0.08 + 0.1 }}
        />
        <span className="app-day__line" />
      </div>
      <div className="app-day__body">
        <h3>
          <span className="app-day__num">
            {t('common.day')} {day.numero_dia}
          </span>
          {day.titulo} — {day.fecha?.slice(0, 10)}
        </h3>
        {children}
      </div>
    </motion.section>
  );
}

export function AnimatedEvent({ evento, onEdit, onDelete }) {
  const { t } = useI18n();
  return (
    <motion.li
      className="app-day__event"
      layout
      initial={{ opacity: 1, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, x: -12 }}
      whileHover={{ x: 4 }}
    >
      <div>
        <strong>{evento.titulo}</strong>
        {evento.atractivo && <p>{evento.atractivo.nombre}</p>}
        <small>{evento.fecha_hora?.replace('T', ' ').slice(0, 16)}</small>
      </div>
      <div className="app-card__actions">
        {onEdit && (
          <button type="button" className="btn btn-secondary" onClick={() => onEdit(evento)}>
            {t('common.edit')}
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={onDelete}>
          {t('common.delete')}
        </button>
      </div>
    </motion.li>
  );
}
