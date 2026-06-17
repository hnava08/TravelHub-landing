const PLAN_KEY = 'travelhub-user-plan';
const LEADS_KEY = 'travelhub-leads';

export const PLAN_IDS = ['freemium', 'pro', 'enterprise'];

export const PLAN_NAMES = {
  freemium: 'Freemium',
  pro: 'Pro',
  enterprise: 'Enterprise',
};

export const PLAN_ROLES = {
  freemium: 'Turista',
  pro: 'Operador local',
  enterprise: 'DMO',
};

/** @deprecated Usa PLAN_NAMES o el componente PlanTitle */
export const PLAN_LABELS = { ...PLAN_NAMES };

export const PLAN_FEATURES = {
  freemium: {
    maxTripDays: 3,
    limitedPdf: true,
    fullIcsExport: false,
    icsImport: false,
    shareEdit: false,
    collaborators: false,
    manageExperiences: false,
    manageRoutes: false,
    manageCatalog: false,
  },
  pro: {
    maxTripDays: null,
    limitedPdf: false,
    fullIcsExport: true,
    icsImport: true,
    shareEdit: true,
    collaborators: true,
    manageExperiences: true,
    manageRoutes: false,
    manageCatalog: false,
  },
  enterprise: {
    maxTripDays: null,
    limitedPdf: false,
    fullIcsExport: true,
    icsImport: true,
    shareEdit: true,
    collaborators: true,
    manageExperiences: true,
    manageRoutes: true,
    manageCatalog: true,
  },
};

const ROL_TO_PLAN = {
  turista: 'freemium',
  operador: 'pro',
  dmo: 'enterprise',
  admin: 'enterprise',
};

const PLAN_TO_ROL = {
  freemium: 'turista',
  pro: 'operador',
  enterprise: 'dmo',
};

export function planFromRol(rol) {
  return ROL_TO_PLAN[rol] ?? 'freemium';
}

export function rolFromPlan(planId) {
  return PLAN_TO_ROL[planId] ?? 'turista';
}

export function getStoredPlan() {
  try {
    return sessionStorage.getItem(PLAN_KEY) || localStorage.getItem(PLAN_KEY) || '';
  } catch {
    return '';
  }
}

export function persistPlan(planId) {
  if (!planId || !PLAN_IDS.includes(planId)) return;
  try {
    sessionStorage.setItem(PLAN_KEY, planId);
    localStorage.setItem(PLAN_KEY, planId);
  } catch {
    /* storage unavailable */
  }
}

export function syncUserPlan(user) {
  const planId = user?.rol ? planFromRol(user.rol) : getStoredPlan() || 'freemium';
  persistPlan(planId);
  return planId;
}

export function getEffectivePlan(user) {
  if (user?.rol) return planFromRol(user.rol);
  const stored = getStoredPlan();
  return PLAN_IDS.includes(stored) ? stored : 'freemium';
}

export function getPlanFeatures(planId) {
  return PLAN_FEATURES[planId] ?? PLAN_FEATURES.freemium;
}

export function countTripDays(fechaInicio, fechaFin) {
  if (!fechaInicio || !fechaFin) return 0;
  const start = new Date(`${fechaInicio}T00:00:00`);
  const end = new Date(`${fechaFin}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;
  return Math.floor((end - start) / 86400000) + 1;
}

export function validateTripDaysForPlan(fechaInicio, fechaFin, planId) {
  const features = getPlanFeatures(planId);
  if (!features.maxTripDays) return null;
  const days = countTripDays(fechaInicio, fechaFin);
  if (days > features.maxTripDays) {
    return { days, max: features.maxTripDays };
  }
  return null;
}

export function clearStoredPlan() {
  try {
    sessionStorage.removeItem(PLAN_KEY);
    localStorage.removeItem(PLAN_KEY);
  } catch {
    /* ignore */
  }
}

export function saveLead(payload) {
  try {
    const leads = JSON.parse(localStorage.getItem(LEADS_KEY) || '[]');
    leads.unshift({ ...payload, savedAt: new Date().toISOString() });
    localStorage.setItem(LEADS_KEY, JSON.stringify(leads.slice(0, 50)));
    return true;
  } catch {
    return false;
  }
}

export const PLAN_PRICING = {
  freemium: { price: 0, periodKey: 'forever' },
  pro: { price: 49, periodKey: 'monthly' },
  enterprise: { price: 120, periodKey: 'monthly' },
};

export function getUpgradePlans(currentPlanId) {
  if (currentPlanId === 'freemium') return ['pro', 'enterprise'];
  if (currentPlanId === 'pro') return ['enterprise'];
  return [];
}

export function getPlanRegisterPath(planId) {
  return planId ? `/registro?plan=${encodeURIComponent(planId)}` : '/registro';
}

export function getPlanCheckoutPath(planId) {
  return `/app/plan/checkout/${planId}`;
}
