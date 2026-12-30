'use client';

import { useState } from 'react';
import { Gauge, Rocket, Server, Users } from 'lucide-react';
import { CountUp } from '@/src/components/effects/count-up';
import { SectionHead } from '@/src/components/effects/section-head';
import { useI18n } from '@/src/components/i18n-provider';
import { experiences } from '@/src/constants/experiences';
import { sectionIds } from '@/src/constants/section-ids';
import { revealDelay } from '@/src/lib/reveal';

const syncForge = experiences.find(({ id }) => id === 'syncForge');

const cards = [
  { id: 'performance', Icon: Gauge },
  { id: 'architecture', Icon: Server },
  { id: 'scalability', Icon: Rocket },
  { id: 'leadership', Icon: Users },
] as const;

type CardId = (typeof cards)[number]['id'];

export function AboutSection() {
  const { dictionary } = useI18n();
  // Em telas largas um painel fica aberto por vez; clicar em outro abre o próximo
  const [activeCard, setActiveCard] = useState<CardId>('performance');
  const [leadershipBefore, leadershipAfter] =
    dictionary.about.cards.leadership.description.split('{company}');
  const stats = [
    { value: dictionary.about.stats.seniorityValue, label: dictionary.about.stats.seniorityLabel },
    {
      value: dictionary.about.stats.experienceValue,
      label: dictionary.about.stats.experienceLabel,
    },
  ];

  return (
    <section id={sectionIds.about} className="section-pad">
      <div className="shell">
        <SectionHead before={dictionary.about.titleBefore} accent={dictionary.about.titleAccent} />

        <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <p data-reveal className="text-xl leading-relaxed md:text-[1.4rem]">
              {dictionary.about.paragraphs.first}
            </p>
            <p
              data-reveal
              style={revealDelay(1, 120)}
              className="text-lg leading-relaxed text-muted-foreground"
            >
              {dictionary.about.paragraphs.second}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 lg:col-span-5">
            {stats.map(({ value, label }, index) => (
              <div
                key={label}
                data-reveal
                style={revealDelay(index + 1, 130)}
                className="flex aspect-square flex-col justify-between border border-(--line) p-5 transition-colors duration-500 hover:border-primary"
              >
                <dt className="label text-muted-foreground">{label}</dt>
                <dd className="display text-[clamp(2.4rem,4.6vw,4.5rem)] text-primary-text">
                  <CountUp value={value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-[clamp(3rem,7vw,6rem)] flex flex-col gap-3 lg:h-[21rem] lg:flex-row">
          {cards.map(({ id, Icon }, index) => {
            const isActive = activeCard === id;

            return (
              <article
                key={id}
                data-reveal
                style={revealDelay(index, 90)}
                className={`group relative flex min-w-0 flex-col justify-between gap-8 overflow-hidden border p-[clamp(1.25rem,2vw,2rem)] transition-[flex-grow,background-color,border-color,color] duration-700 ease-out-expo lg:basis-0 ${
                  isActive
                    ? 'lg:grow-[3.4] lg:border-primary lg:bg-primary lg:text-primary-foreground'
                    : 'border-(--line) lg:grow lg:cursor-pointer lg:hover:border-primary lg:hover:bg-foreground/[0.05]'
                } max-lg:border-(--line)`}
              >
                <div className="flex items-start justify-between gap-4">
                  <Icon
                    aria-hidden="true"
                    className={`size-9 shrink-0 transition-all duration-700 ease-out-expo ${
                      isActive
                        ? 'lg:scale-125 lg:-rotate-12 lg:text-primary-foreground'
                        : 'lg:text-primary-text lg:group-hover:scale-110 lg:group-hover:-rotate-6'
                    } max-lg:text-primary-text`}
                  />

                  {/* Sinal de "abrir": vira um traço no painel aberto. No celular tudo já fica aberto. */}
                  <span
                    aria-hidden="true"
                    className={`relative hidden size-10 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,rotate] duration-500 ease-out-expo lg:flex ${
                      isActive
                        ? 'rotate-180 border-primary-foreground/40'
                        : 'border-foreground/30 group-hover:rotate-90 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'
                    }`}
                  >
                    <span className="absolute h-px w-3.5 bg-current" />
                    <span
                      className={`absolute h-3.5 w-px bg-current transition-transform duration-500 ease-out-expo ${
                        isActive ? 'scale-y-0' : ''
                      }`}
                    />
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">
                    {/* O ::after estica o botão pelo painel inteiro */}
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveCard(id)}
                      className="cursor-[inherit] text-left outline-none lg:after:absolute lg:after:inset-0 lg:after:content-[''] lg:focus-visible:after:ring-2 lg:focus-visible:after:ring-ring lg:focus-visible:after:ring-inset max-lg:pointer-events-none"
                    >
                      {dictionary.about.cards[id].title}
                    </button>
                  </h3>
                  {/* Fora do painel aberto a descrição fica recolhida; no celular todas aparecem */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-700 ease-out-expo ${
                      isActive
                        ? 'lg:grid-rows-[1fr] lg:opacity-100'
                        : 'lg:grid-rows-[0fr] lg:opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`pt-3 leading-relaxed max-lg:text-muted-foreground lg:w-[min(30rem,48vw)] ${
                          isActive ? '' : 'lg:invisible'
                        }`}
                      >
                        {id === 'leadership' ? (
                          <>
                            {leadershipBefore}
                            <a
                              href={syncForge?.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative z-10 font-medium underline decoration-current/60 underline-offset-4 hover:decoration-current max-lg:text-primary-text"
                            >
                              {syncForge?.company}
                            </a>
                            {leadershipAfter}
                          </>
                        ) : (
                          dictionary.about.cards[id].description
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
