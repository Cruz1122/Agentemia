import { commonLabels } from "./common";
import { authLabels } from "./auth";
import { sidebarLabels } from "./sidebar";
import { homeLabels } from "./home";
import { subjectLabels } from "./subject";

export const labels = {
  common: commonLabels,
  auth: authLabels,
  sidebar: sidebarLabels,
  home: homeLabels,
  subject: subjectLabels,
} as const;

export { commonLabels } from "./common";
export { authLabels } from "./auth";
export { sidebarLabels } from "./sidebar";
export { homeLabels } from "./home";
export { subjectLabels } from "./subject";
export type Labels = typeof labels;

