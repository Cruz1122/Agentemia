import { commonLabels } from "./common";
import { authLabels } from "./auth";

export const labels = {
  common: commonLabels,
  auth: authLabels,
} as const;

export { commonLabels } from "./common";
export { authLabels } from "./auth";
export type Labels = typeof labels;

