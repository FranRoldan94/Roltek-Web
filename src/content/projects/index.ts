import type { Project } from "@/types/content";
import { iosGuide } from "./ios-guide";
import { mindcrown } from "./mindcrown";
import { steporbit } from "./steporbit";

/**
 * Every project shown on the site, newest first.
 * To add one, create a file next to this one and append it here.
 */
export const projects: Project[] = [iosGuide, mindcrown, steporbit];
