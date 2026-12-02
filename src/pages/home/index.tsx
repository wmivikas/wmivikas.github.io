import { usePageTitle } from "@/hooks/use-pagetitle";

import IntroductionSection from "./sections/introduction";
import NewsSection from "./sections/news";
import ExperienceSection from "./sections/experience";
import PublicationsSection from "./sections/publications";
import TalksSection from "./sections/talks";
import ServicesSection from "./sections/services";
import SkillsSection from "./sections/skills";

import { homepage } from "@/data/homepage";
import { news } from "@/data/news";
import { education } from "@/data/education";
import { workExperience } from "@/data/workExperience";
import { publicationsFeatured } from "@/data/publications.featured";
import { talks } from "@/data/talks";
import { services } from "@/data/services";
import { skills } from "@/data/skills";
import type { SectionName } from "@/types/content";

// Each section, and whether it has anything to show. A section whose list in
// config/content.yaml is empty is skipped, so it never renders a bare heading.
const sections: Record<SectionName, { component: React.ComponentType; visible: boolean }> = {
  Introduction: { component: IntroductionSection, visible: true },
  News: { component: NewsSection, visible: news.length > 0 },
  Experience: {
    component: ExperienceSection,
    visible: education.length > 0 || workExperience.length > 0,
  },
  Publications: { component: PublicationsSection, visible: publicationsFeatured.items.length > 0 },
  Talks: { component: TalksSection, visible: talks.length > 0 },
  Services: { component: ServicesSection, visible: services.length > 0 },
  Skills: {
    component: SkillsSection,
    visible: Object.values(skills).some((items) => items.length > 0),
  },
};

export default function HomePage() {
  usePageTitle("About Me");

  return (
    <div className="flex flex-1 flex-col items-center gap-24 my-4">
      {homepage.map((name) => {
        const { component: SectionComponent, visible } = sections[name];
        if (!visible) return null;
        return (
          <div key={name} className="w-full max-w-5xl px-2 md:px-8">
            <SectionComponent />
          </div>
        );
      })}
    </div>
  );
}
