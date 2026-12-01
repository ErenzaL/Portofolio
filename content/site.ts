import { about } from "./about";
import { achievements } from "./achievements";
import { education, languages, scholarships, training } from "./education";
import { experience } from "./experience";
import { journey } from "./journey";
import { talktrail } from "./competition";
import { profile } from "./profile";
import { skills } from "./skills";

/** Everything on the homepage that is not a project, as one localisable object. */
export const site = { profile, about, education, languages, scholarships, training, experience, achievements, skills, journey, talktrail };
export type Site = typeof site;
