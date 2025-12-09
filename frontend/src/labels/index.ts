import { commonLabels } from "./common";
import { authLabels } from "./auth";
import { sidebarLabels } from "./sidebar";
import { homeLabels } from "./home";

export const labels = {
  common: commonLabels,
  auth: authLabels,
  sidebar: sidebarLabels,
  home: homeLabels,
} as const;

export { commonLabels } from "./common";
export { authLabels } from "./auth";
export { sidebarLabels } from "./sidebar";
export { homeLabels } from "./home";
export type Labels = typeof labels;

