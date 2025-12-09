import { commonLabels } from "./common";
import { authLabels } from "./auth";
import { sidebarLabels } from "./sidebar";

export const labels = {
  common: commonLabels,
  auth: authLabels,
  sidebar: sidebarLabels,
} as const;

export { commonLabels } from "./common";
export { authLabels } from "./auth";
export { sidebarLabels } from "./sidebar";
export type Labels = typeof labels;

