import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  PLAN_NAMES,
  getEffectivePlan,
  getPlanFeatures,
} from '../utils/planStorage';

export function usePlan() {
  const { user } = useAuth();

  return useMemo(() => {
    const planId = getEffectivePlan(user);
    const features = getPlanFeatures(planId);
    return {
      planId,
      features,
      label: PLAN_NAMES[planId] ?? planId,
    };
  }, [user]);
}
