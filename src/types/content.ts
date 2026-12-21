// Shapes of the data in config/content.yaml. The build checks the YAML
// against these, so a missing or misspelled field fails with a clear error
// instead of producing a broken page.
import type { IconType } from "react-icons";

export type SectionName =
  | "Introduction"
  | "News"
  | "Experience"
  | "Publications"
  | "Talks"
  | "Services"
  | "Skills";

export type HomepageType = SectionName[];

export interface ProfileLink {
  name: string;
  url: string;
  icon: IconType;
}

export interface ProfileType {
  name: string;
  headline?: string | null;
  email?: string | null;
  location?: string | null;
  profileImage: string;
  links: ProfileLink[];
  biography?: string | null;
}

export interface NewsItem {
  date: string;
  text: string;
  link?: string | null;
  linkLabel?: string | null;
}

export type NewsType = NewsItem[];

export interface EducationItem {
  degree: string;
  school: string;
  years?: string | null;
  logo?: string | null;
}

export type EducationType = EducationItem[];

export interface WorkExperienceItem {
  title: string;
  company: string;
  years?: string | null;
  logo?: string | null;
}

export type WorkExperienceType = WorkExperienceItem[];

export interface Publication {
  title: string;
  authors: string;
  year: number | string;
  venue: string;
  link?: string | null;
  featured?: boolean;
}

export interface PublicationsType {
  authorName: string;
  items: Publication[];
}

export interface TalkItem {
  category?: string | null;
  title: string;
  organization?: string | null;
  date?: string | null;
  link?: string | null;
  image?: string | null;
}

export type TalksType = TalkItem[];

export interface ServiceItem {
  category?: string | null;
  role: string;
  organization?: string | null;
  date?: string | null;
  link?: string | null;
  image?: string | null;
}

export type ServicesType = ServiceItem[];

export interface SkillItem {
  name: string;
  logo?: string | null;
  proficiency?: string | null;
  description?: string | null;
}

export type SkillsType = Record<string, SkillItem[]>;

// A blog post, generated from public/blog/<slug>/index.md.
export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string | null;
  cover: string | null;
  html: string;
}
