import { FaGraduationCap, FaBriefcase } from "react-icons/fa6";
import type { IconType } from "react-icons";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { education } from "@/data/education";
import { workExperience } from "@/data/workExperience";

interface Entry {
  place: string;
  years?: string | null;
  detail: string;
  logo?: string | null;
}

export default function ExperienceSection() {
  const cards = [
    {
      title: "Education",
      icon: FaGraduationCap,
      entries: education.map((edu) => ({
        place: edu.school,
        years: edu.years,
        detail: edu.degree,
        logo: edu.logo,
      })),
    },
    {
      title: "Work Experience",
      icon: FaBriefcase,
      entries: workExperience.map((job) => ({
        place: job.company,
        years: job.years,
        detail: job.title,
        logo: job.logo,
      })),
    },
  ].filter((card) => card.entries.length > 0);

  // One card is centred at half width rather than stretched across the page.
  const layout =
    cards.length > 1 ? "grid grid-cols-1 md:grid-cols-2 gap-4" : "grid grid-cols-1 md:w-1/2 mx-auto";

  return (
    <div className={layout}>
      {cards.map((card) => (
        <ExperienceCard key={card.title} {...card} />
      ))}
    </div>
  );
}

function ExperienceCard({
  title,
  icon: Icon,
  entries,
}: {
  title: string;
  icon: IconType;
  entries: Entry[];
}) {
  return (
    <Card className="rounded-md md:px-2">
      <CardHeader>
        <CardTitle className="flex flex-row justify-center items-center gap-2 text-plus">
          <Icon />
          {title}
        </CardTitle>
      </CardHeader>
      <ScrollArea className="max-h-96">
        <CardContent className="space-y-4">
          {entries.map((entry, index) => (
            <div key={index} className="flex items-center gap-4">
              {entry.logo ? (
                <img
                  src={entry.logo}
                  alt={`${entry.place} logo`}
                  className="w-12 h-12 shrink-0 object-contain rounded dark:bg-white"
                  loading="lazy"
                />
              ) : (
                <div className="w-12 h-12 shrink-0 rounded bg-muted flex items-center justify-center text-muted-foreground">
                  <Icon className="w-6 h-6" />
                </div>
              )}
              <div>
                <div className="font-semibold">{entry.place}</div>
                {entry.years && <div className="text-sm text-muted-foreground">{entry.years}</div>}
                <div className="text-sm">{entry.detail}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
