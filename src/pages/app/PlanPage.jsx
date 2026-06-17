import { Link } from 'react-router-dom';
import AppIcon from '../../components/app/AppIcon';
import AppPage, { AppPageHeader } from '../../components/app/AppPage';
import PlanTitle from '../../components/app/PlanTitle';
import { useI18n } from '../../context/I18nContext';
import { usePlan } from '../../hooks/usePlan';
import {
  PLAN_NAMES,
  PLAN_PRICING,
  getPlanCheckoutPath,
  getUpgradePlans,
} from '../../utils/planStorage';

const PLAN_FEATURES_FALLBACK = {
  pro: 'plans.upgradeFeatures.pro',
  enterprise: 'plans.upgradeFeatures.enterprise',
};

export default function PlanPage() {
  const { t } = useI18n();
  const { planId } = usePlan();
  const upgrades = getUpgradePlans(planId);
  const currentPricing = PLAN_PRICING[planId];

  const getPlanFeatures = (targetId) => {
    const landingPlan = t('landing.pricing.plans')?.find?.((p) => p.id === targetId);
    if (Array.isArray(landingPlan?.features) && landingPlan.features.length > 0) {
      return landingPlan.features.slice(0, 5);
    }
    const fallback = t(PLAN_FEATURES_FALLBACK[targetId]);
    return Array.isArray(fallback) ? fallback : [];
  };

  return (
    <AppPage>
      <AppPageHeader
        label={t('plans.manageLabel')}
        title={t('plans.manageTitle')}
        subtitle={t('plans.manageSubtitle')}
      />

      <section className="plan-current">
        <div className="plan-current__main">
          <p className="plan-current__label">{t('plans.activePlan')}</p>
          <PlanTitle planId={planId} size="lg" />
        </div>
        <div className="plan-current__price">
          <span className="plan-current__amount">${currentPricing.price}</span>
          <span className="plan-current__period">
            {t(`plans.period.${currentPricing.periodKey}`)}
          </span>
        </div>
      </section>

      {upgrades.length === 0 ? (
        <p className="app-hint plan-page__hint">{t('plans.alreadyTopPlan')}</p>
      ) : (
        <section className="plan-options">
          <h2 className="plan-options__title">{t('plans.availableUpgrades')}</h2>
          <ul className="plan-options__grid">
            {upgrades.map((targetId) => {
              const pricing = PLAN_PRICING[targetId];
              const landingPlan = t('landing.pricing.plans')?.find?.((p) => p.id === targetId);
              const features = getPlanFeatures(targetId);

              return (
                <li key={targetId} className={`plan-option plan-option--${targetId}`}>
                  <div className="plan-option__head">
                    <PlanTitle planId={targetId} size="md" />
                    <div className="plan-option__price">
                      <span className="plan-option__amount">${pricing.price}</span>
                      <span className="plan-option__period">
                        {t(`plans.period.${pricing.periodKey}`)}
                      </span>
                    </div>
                  </div>

                  {landingPlan?.description ? (
                    <p className="plan-option__desc">{landingPlan.description}</p>
                  ) : null}

                  <ul className="plan-option__features">
                    {features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>

                  <Link
                    to={getPlanCheckoutPath(targetId)}
                    className="btn plan-option__cta"
                  >
                    <AppIcon name="card" size={16} />
                    {t('plans.payWithCardAmount', { amount: pricing.price })}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Link to="/app" className="btn btn-secondary plan-page__back">
        {t('common.back')}
      </Link>
    </AppPage>
  );
}
