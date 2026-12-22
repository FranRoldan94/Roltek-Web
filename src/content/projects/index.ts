import type { Project } from "@/types/content";
import { iosGuide } from "./ios-guide";
import { steporbit } from "./steporbit";

/**
 * Every project shown on the site, in the order they are listed.
 * To add one, create a file next to this one and append it here.
 */
export const projects: Project[] = [iosGuide, steporbit];
