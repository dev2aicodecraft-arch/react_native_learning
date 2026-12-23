import { useAuth } from "@clerk/expo";
import { PLAN_LIMITS } from "@/lib/plans";


export function usePlan() {
  const { has } = useAuth();
  const pro = has?.({ plan: "pro" }) ?? false;
  return { pro, limits: pro ? PLAN_LIMITS.pro : PLAN_LIMITS.free };
}
