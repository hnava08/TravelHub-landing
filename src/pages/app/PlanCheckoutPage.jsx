import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import AppIcon from '../../components/app/AppIcon';
import AppPage, { AppAlert, AppPageHeader } from '../../components/app/AppPage';
import PlanTitle from '../../components/app/PlanTitle';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { usePlan } from '../../hooks/usePlan';
import { checkoutPlan } from '../../services/api';
import {
  PLAN_NAMES,
  PLAN_PRICING,
  getUpgradePlans,
} from '../../utils/planStorage';

function formatCardNumber(value) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
    .trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function PaymentCardPreview({ cardholder, cardNumber, expiry }) {
  const displayNumber = cardNumber || '•••• •••• •••• ••••';
  const displayName = cardholder || 'NOMBRE APELLIDO';
  const displayExpiry = expiry || 'MM/AA';

  return (
    <div className="payment-card-preview" aria-hidden="true">
      <div className="payment-card-preview__chip" />
      <p className="payment-card-preview__number">{displayNumber}</p>
      <div className="payment-card-preview__footer">
        <span className="payment-card-preview__name">{displayName.toUpperCase()}</span>
        <span className="payment-card-preview__expiry">{displayExpiry}</span>
      </div>
    </div>
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function PlanCheckoutPage() {
  const { planId } = useParams();
  const { refreshSession } = useAuth();
  const { t } = useI18n();
  const { planId: currentPlanId } = usePlan();

  const [form, setForm] = useState({
    cardholder: '',
    card_number: '',
    expiry: '',
    cvv: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [saving, setSaving] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  const planName = t(`plans.names.${planId}`) || PLAN_NAMES[planId];

  const processingSteps = useMemo(
    () => [t('plans.stepValidate'), t('plans.stepProcess'), t('plans.stepConfirm')],
    [t],
  );

  if (!planId || !PLAN_NAMES[planId] || planId === 'freemium') {
    return <Navigate to="/app/plan" replace />;
  }

  if (!getUpgradePlans(currentPlanId).includes(planId)) {
    return <Navigate to="/app/plan" replace />;
  }

  const pricing = PLAN_PRICING[planId];

  const handleChange = (e) => {
    const { name, value } = e.target;
    let next = value;
    if (name === 'card_number') next = formatCardNumber(value);
    if (name === 'expiry') next = formatExpiry(value);
    if (name === 'cvv') next = value.replace(/\D/g, '').slice(0, 4);
    setForm((prev) => ({ ...prev, [name]: next }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      for (const step of processingSteps) {
        setProcessingStep(step);
        await sleep(700);
      }

      const data = await checkoutPlan({
        plan: planId,
        cardholder: form.cardholder.trim(),
        card_number: form.card_number.replace(/\s/g, ''),
        expiry: form.expiry,
        cvv: form.cvv,
      });
      await refreshSession();
      setSuccess(data.receipt);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      setProcessingStep('');
    }
  };

  if (success) {
    return (
      <AppPage>
        <AppPageHeader
          label={t('plans.checkoutLabel')}
          title={t('plans.paymentSuccessTitle')}
          subtitle={t('plans.paymentSuccessSubtitle', { plan: planName })}
        />
        <div className="checkout-receipt checkout-receipt--success">
          <div className="checkout-receipt__icon" aria-hidden="true">
            ✓
          </div>
          <p>
            <strong>{t('plans.receiptReference')}:</strong> {success.reference}
          </p>
          <p>
            <strong>{t('plans.receiptAmount')}:</strong> ${success.amount_usd} USD
          </p>
          <p>
            <strong>{t('plans.receiptCard')}:</strong> •••• {success.card_last4}
          </p>
        </div>
        <div className="app-card__actions">
          <Link to="/app" className="btn">
            {t('plans.goToDashboard')}
          </Link>
          <Link to="/app/plan" className="btn btn-secondary">
            {t('plans.manageTitle')}
          </Link>
        </div>
      </AppPage>
    );
  }

  return (
    <AppPage>
      <AppPageHeader
        label={t('plans.checkoutLabel')}
        title={t('plans.checkoutTitle', { plan: planName })}
        subtitle={t('plans.checkoutSubtitle')}
      />

      <div className="checkout-layout">
        <aside className="checkout-layout__aside">
          <div className="checkout-summary">
            <PlanTitle planId={planId} size="md" />
            <p className="checkout-summary__price">
              ${pricing.price} <small>{t(`plans.period.${pricing.periodKey}`)}</small>
            </p>
          </div>

          <PaymentCardPreview
            cardholder={form.cardholder}
            cardNumber={form.card_number}
            expiry={form.expiry}
          />
        </aside>

        <form className="app-form checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-form__header">
            <AppIcon name="card" size={20} />
            <h2>{t('plans.cardFormTitle')}</h2>
          </div>

          <div className="app-form__group">
            <label htmlFor="cardholder">{t('plans.cardholder')}</label>
            <input
              id="cardholder"
              name="cardholder"
              value={form.cardholder}
              onChange={handleChange}
              placeholder={t('forms.cardholderPlaceholder')}
              autoComplete="cc-name"
              required
            />
          </div>
          <div className="app-form__group">
            <label htmlFor="card_number">{t('plans.cardNumber')}</label>
            <input
              id="card_number"
              name="card_number"
              inputMode="numeric"
              autoComplete="cc-number"
              value={form.card_number}
              onChange={handleChange}
              placeholder="0000 0000 0000 0000"
              required
            />
          </div>
          <div className="app-form__row">
            <div className="app-form__group">
              <label htmlFor="expiry">{t('plans.cardExpiry')}</label>
              <input
                id="expiry"
                name="expiry"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={form.expiry}
                onChange={handleChange}
                placeholder="MM/AA"
                required
              />
            </div>
            <div className="app-form__group">
              <label htmlFor="cvv">{t('plans.cardCvv')}</label>
              <input
                id="cvv"
                name="cvv"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={form.cvv}
                onChange={handleChange}
                placeholder="123"
                required
              />
            </div>
          </div>

          <AppAlert message={error} />

          <div className="app-card__actions">
            <button type="submit" className="btn checkout-form__submit" disabled={saving}>
              <AppIcon name="card" size={16} />
              {saving ? t('plans.processingPayment') : t('plans.payNow', { amount: pricing.price })}
            </button>
            <Link to="/app/plan" className="btn btn-secondary">
              {t('common.cancel')}
            </Link>
          </div>
        </form>
      </div>

      {saving && (
        <div className="checkout-processing" role="status" aria-live="polite">
          <div className="checkout-processing__panel">
            <div className="checkout-processing__spinner" aria-hidden="true" />
            <p>{processingStep || t('plans.processingPayment')}</p>
          </div>
        </div>
      )}
    </AppPage>
  );
}
