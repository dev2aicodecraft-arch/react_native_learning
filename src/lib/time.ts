import { format } from "date-fns";

// 58 → "0:58"
export const clock = (seconds: number) =>
  format(new Date(2000, 0, 1, 0, 0, Math.max(0, Math.round(seconds))), "m:ss");
