'use client';

import { useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { SectionHead } from '@/src/components/effects/section-head';
import { useI18n } from '@/src/components/i18n-provider';
import { experiences, type Experience } from '@/src/constants/experiences';
import { sectionIds } from '@/src/constants/section-ids';
import { ScrollTrigger } from '@/src/lib/motion';
import { revealDelay } from '@/src/lib/reveal';

const VISIBLE_ACHIEVEMENTS = 2;

// A altura da página muda quando um item abre; os gatilhos de scroll precisam ser recalculados
const refreshScroll = () => requestAnimationFrame(() => ScrollTrigger.refresh());

function AchievementList({ achievements }: { achievements: string[] }) {
  return (
    <ul className="space-y-3">
      {achievements.map((achievement) => (
        <li key={achievement} className="flex items-start gap-3">
          <span aria-hidden="true" className="mt-2.5 h-px w-4 shrink-0 bg-primary" />
          <span>{achievement}</span>
        </li>
      ))}
    </ul>
  );
}

function CompanyLink({ experience }: { experience: Experience }) {
  return (
    <a
      href={experience.url}
      target="_blank"
      rel="noopener noreferrer"
      className="link-line inline-flex items-center gap-1 font-medium text-primary-text"
    >
      {experience.company}
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </a>
  );
}

export function ExperienceSection() {
  const { dictionary } = useI18n();
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const current = experiences.filter(({ isCurrent }) => isCurrent);
  const previous = experiences.filter(({ isCurrent }) => !isCurrent);

  const getContent = (id: string) =>
    dictionary.experience.items[id as keyof typeof dictionary.experience.items];

  const toggleExpanded = (id: string) => {
    setExpandedIds((ids) =>
      ids.includes(id) ? ids.filter((expandedId) => expandedId !== id) : [...ids, id]
    );
    refreshScroll();
  };

  return (
    <section id={sectionIds.experience} className="section-pad">
      <div className="shell">
        <SectionHead
          before={dictionary.experience.titleBefore}
          accent={dictionary.experience.titleAccent}
        />

        <div>
          <h3 data-reveal className="label mb-8 flex items-center gap-3 text-muted-foreground">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            {dictionary.experience.current}
          </h3>

          {current.map((experience, index) => {
            const content = getContent(experience.id);
            const isExpanded = expandedIds.includes(experience.id);
            const achievements = isExpanded
              ? content.achievements
              : content.achievements.slice(0, VISIBLE_ACHIEVEMENTS);

            return (
              <article
                key={experience.id}
                data-experience="current"
                data-reveal
                style={revealDelay(index, 120)}
                className="relative grid gap-x-12 gap-y-6 border-y border-(--line) py-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <p className="label text-primary-text">{content.period}</p>
                  <p className="label mt-3 flex items-center gap-2 text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-3.5" />
                    {experience.location}
                  </p>
                </div>

                <div className="lg:col-span-8">
                  <h4 className="font-display text-[clamp(1.9rem,4.4vw,4rem)] leading-[0.95] font-bold tracking-tight">
                    {content.title}
                  </h4>
                  <p className="mt-4 text-lg">
                    <CompanyLink experience={experience} />
                  </p>
                  <p className="mt-6 mb-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
                    {content.description}
                  </p>

                  <div className="max-w-3xl">
                    <AchievementList achievements={achievements} />
                  </div>

                  {content.achievements.length > VISIBLE_ACHIEVEMENTS && (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(experience.id)}
                      className="link-line label mt-6 min-h-11 cursor-pointer text-primary-text"
                    >
                      {isExpanded ? dictionary.experience.showLess : dictionary.experience.showMore}
                    </button>
                  )}
                </div>
              </article>
            );
          })}

          <h3 data-reveal className="label mt-[clamp(3rem,6vw,5rem)] mb-2 text-muted-foreground">
            {dictionary.experience.previous}
          </h3>

          <div>
            {previous.map((experience, index) => {
              const content = getContent(experience.id);

              return (
                <details
                  key={experience.id}
                  data-experience="previous"
                  data-reveal
                  style={revealDelay(index, 70)}
                  onToggle={refreshScroll}
                  className="group relative border-b border-(--line)"
                >
                  <summary className="relative flex min-h-20 cursor-pointer list-none items-center gap-4 py-5 transition-[padding] duration-500 ease-out-expo hover:pl-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                    <span className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-baseline md:gap-4">
                      <span className="font-display text-xl leading-tight font-bold tracking-tight transition-colors duration-300 group-open:text-primary-text group-hover:text-primary-text md:text-[clamp(1.4rem,2.3vw,2.1rem)]">
                        {content.title}
                      </span>
                      <span className="text-sm text-muted-foreground">{experience.company}</span>
                    </span>
                    <span className="label hidden shrink-0 text-muted-foreground sm:block">
                      {content.period}
                    </span>
                    <span
                      aria-hidden="true"
                      className="relative size-4 shrink-0 text-muted-foreground transition-transform duration-500 ease-out-expo group-open:rotate-180 group-open:text-primary-text"
                    >
                      <span className="absolute top-1/2 left-0 h-px w-full bg-current" />
                      <span className="absolute top-0 left-1/2 h-full w-px bg-current transition-transform duration-500 ease-out-expo group-open:scale-y-0" />
                    </span>
                  </summary>

                  <div className="details-body max-w-3xl space-y-5 pb-8">
                    <p className="label flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground">
                      <span className="sm:hidden">{content.period}</span>
                      <span className="flex items-center gap-2">
                        <MapPin aria-hidden="true" className="size-3.5" />
                        {experience.location}
                      </span>
                    </p>
                    <p>
                      <CompanyLink experience={experience} />
                    </p>
                    <p className="leading-relaxed text-muted-foreground">{content.description}</p>
                    <AchievementList achievements={content.achievements} />
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
