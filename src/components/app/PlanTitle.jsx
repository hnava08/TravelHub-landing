import { useI18n } from '../../context/I18nContext';
import { PLAN_NAMES } from '../../utils/planStorage';

export default function PlanTitle({ planId, size = 'md', showRole = true, className = '' }) {
  const { t } = useI18n();
  const name = t(`plans.names.${planId}`) || PLAN_NAMES[planId] || planId;
  const role = t(`plans.roles.${planId}`);

  return (
    <div className={`plan-title plan-title--${size} plan-title--${planId} ${className}`.trim()}>
      <span className="plan-title__name">{name}</span>
      {showRole && role ? <span className="plan-title__role">{role}</span> : null}
    </div>
  );
}
