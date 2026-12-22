import type { Guide } from "@/types/guide";
import { importTasks, reference } from "./imports";
import { module1 } from "./module-1";
import { module2 } from "./module-2";
import { module3 } from "./module-3";
import { module4 } from "./module-4";
import { phase2 } from "./phase-2";
import { phase3 } from "./phase-3";
import { phase4 } from "./phase-4";

export const guide: Guide = {
  sections: [module1, module2, module3, module4, phase2, phase3, phase4],
  reference,
  importTasks,
};
