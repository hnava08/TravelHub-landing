import { Link } from 'react-router-dom';
import PlanTitle from './PlanTitle';
import { useI18n } from '../../context/I18nContext';
import { usePlan } from '../../hooks/usePlan';
import { getUpgradePlans } from '../../utils/planStorage';

export default function PlanBanner({ compact = false }) {
  const { t } = useI18n();
  const { planId, features } = usePlan();
  const canUpgrade = getUpgradePlans(planId).length > 0;

  const limits = [];
  if (features.maxTripDays) {
    limits.push(t('plans.limitDays', { max: features.maxTripDays }));
  }
  if (features.limitedPdf) limits.push(t('plans.limitPdf'));
  if (!features.shareEdit) limits.push(t('plans.limitShareEdit'));
  if (!features.fullIcsExport) limits.push(t('plans.limitIcs'));

  if (compact) {
    return (
      <div className="plan-badge-wrap">
        <PlanTitle planId={planId} size="sm" />
        {canUpgrade && (
          <Link to="/app/plan" className="plan-badge-link">
            {t('plans.upgradeShort')}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className={`plan-banner plan-banner--${planId}`}>
      <div className="plan-banner__head">
        <strong>{t('plans.activePlan')}</strong>
        <PlanTitle planId={planId} size="sm" />
      </div>
      {limits.length > 0 && (
        <p className="plan-banner__limits">
          {t('plans.limitsPrefix')} {limits.join(' · ')}
        </p>
      )}
      {canUpgrade && (
        <p className="plan-banner__upgrade">
          <Link to="/app/plan" className="btn btn-secondary plan-banner__btn">
            {t('plans.upgradePlan')}
          </Link>
        </p>
      )}
    </div>
  );
}
