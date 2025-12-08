import { commonLabels } from "./common";

export const labels = {
  common: commonLabels,
} as const;

export { commonLabels } from "./common";
export type Labels = typeof labels;
