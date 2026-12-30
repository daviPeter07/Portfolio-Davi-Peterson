'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SectionHead } from '@/src/components/effects/section-head';
import { useI18n } from '@/src/components/i18n-provider';
import { TechnologyItem } from '@/src/components/technology-item';
import { sectionIds } from '@/src/constants/section-ids';
import { useMediaQuery } from '@/src/hooks/use-media-query';
import { ScrollTrigger, useGSAP } from '@/src/lib/motion';
import { revealDelay } from '@/src/lib/reveal';
import { scrollToTarget } from '@/src/lib/scroll';
import {
  frontendUI,
  backendAPIs,
  coreLanguages,
  dataDevOps,
  aiAgents,
  cicdDeploy,
  techResources,
  invertInDark,
  type TechItem,
} from '@/src/constants/technologies';

// Mesma condição da variante "tall" do CSS: tela larga, alta o bastante e com animações ligadas
const STAGE_QUERY =
  '(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';
// Quanto de scroll cada grupo ocupa enquanto o palco está preso, em svh
const STEP_SCROLL = 60;
// Colunas da grade empilhada; a cascata de entrada recomeça a cada linha
const STACK_COLUMNS = 4;

type TechGroup = { title: string; items: TechItem[] };
type TechInfo = Record<string, { desc: string; url: string }>;
type GroupsProps = { groups: TechGroup[]; infoMap: TechInfo; countLabel: string };

const pad = (value: number) => String(value).padStart(2, '0');

export function TechnologiesSection() {
  const { dictionary } = useI18n();
  const isStage = useMediaQuery(STAGE_QUERY);
  const groups: TechGroup[] = [
    {
      title: dictionary.technologies.groups.development,
      items: [...frontendUI, ...backendAPIs, ...coreLanguages],
    },
    {
      title: dictionary.technologies.groups.dataInfrastructure,
      items: dataDevOps,
    },
    {
      title: dictionary.technologies.groups.aiAgents,
      items: aiAgents,
    },
    {
      title: dictionary.technologies.groups.cicdDeploy,
      items: cicdDeploy,
    },
  ];

  const infoMap: TechInfo = Object.fromEntries(
    Object.entries(techResources).map(([name, value]) => [
      name,
      {
        desc: dictionary.technologies.docs[name as keyof typeof dictionary.technologies.docs],
        url: value.url,
      },
    ])
  );

  // A troca de layout muda a altura da página; as animações de scroll precisam recalcular
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [isStage]);

  return (
    <section
      id={sectionIds.technologies}
      className={`border-y border-(--line) bg-foreground/[0.03] ${
        isStage ? 'pt-[clamp(5rem,11vw,10rem)]' : 'section-pad'
      }`}
    >
      <div className="shell">
        <SectionHead
          before={dictionary.technologies.titleBefore}
          accent={dictionary.technologies.titleAccent}
          className={isStage ? 'mb-0' : ''}
        />
      </div>

      {isStage ? (
        <TechStage groups={groups} infoMap={infoMap} countLabel={dictionary.common.stacks} />
      ) : (
        <TechStack groups={groups} infoMap={infoMap} countLabel={dictionary.common.stacks} />
      )}
    </section>
  );
}

// Telas largas: o bloco fica preso no meio da tela e cada trecho de scroll abre o próximo grupo.
// O nome do grupo aberto fica grande logo acima da grade, e a régua no topo mostra em que
// etapa a pessoa está e quanto falta para a próxima.
function TechStage({ groups, infoMap, countLabel }: GroupsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // -1 até o palco entrar na tela, para o primeiro grupo também ter a entrada animada
  const [active, setActive] = useState(-1);
  const current = Math.max(active, 0);

  useGSAP(() => {
    const track = trackRef.current;
    if (!track) return;

    const stepAt = (progress: number) =>
      Math.min(groups.length - 1, Math.floor(progress * groups.length));

    const pinned = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        setActive(stepAt(self.progress));
        // Cada trecho da régua enche conforme o scroll passa pelo seu grupo
        fillRefs.current.forEach((fill, index) => {
          const amount = Math.min(1, Math.max(0, self.progress * groups.length - index));
          if (fill) fill.style.scale = `${amount} 1`;
        });
      },
    });

    ScrollTrigger.create({
      trigger: track,
      start: 'top 55%',
      onEnter: () => setActive(stepAt(pinned.progress)),
    });
  }, [groups.length]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    scrollToTarget(top + ((index + 0.5) / groups.length) * distance);
  };

  return (
    <div
      ref={trackRef}
      className="-mt-[10svh]"
      style={{ height: `${100 + groups.length * STEP_SCROLL}svh` }}
    >
      <div className="sticky top-0 flex h-svh items-center">
        <div className="shell">
          <ol className="grid grid-cols-4 gap-4">
            {groups.map(({ title }, index) => (
              <li key={title}>
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={index === current ? 'step' : undefined}
                  className={`block w-full cursor-pointer text-left transition-opacity duration-500 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                    index === current ? '' : 'opacity-45 hover:opacity-90'
                  }`}
                >
                  <span className="relative block h-0.5 overflow-hidden bg-foreground/15">
                    <span
                      ref={(element) => {
                        fillRefs.current[index] = element;
                      }}
                      style={{ scale: '0 1' }}
                      className="absolute inset-0 origin-left bg-primary"
                    />
                  </span>
                  <span className="label mt-3 flex items-baseline gap-3">
                    <span className="text-primary-text">{pad(index + 1)}</span>
                    <span>{title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-[clamp(2rem,6vh,4rem)] flex items-end justify-between gap-8">
            <div className="grid min-w-0">
              {groups.map(({ title }, index) => (
                <h3
                  key={title}
                  data-active={index === active}
                  aria-hidden={index !== active}
                  className="tech-title display col-start-1 row-start-1 text-[clamp(2.5rem,5.2vw,5rem)]"
                >
                  <span>{title}</span>
                </h3>
              ))}
            </div>
            <p className="label shrink-0 pb-2 text-muted-foreground">
              {pad(groups[current].items.length)} / {countLabel}
            </p>
          </div>

          <div className="mt-[clamp(1.25rem,3.5vh,2.25rem)] grid">
            {groups.map(({ title, items }, index) => (
              <div
                key={title}
                data-active={index === active}
                aria-hidden={index !== active}
                className="tech-panel col-start-1 row-start-1 grid grid-cols-5 gap-3 self-start"
              >
                {items.map((tech, itemIndex) => (
                  <div
                    key={tech.name}
                    className="tech-cell"
                    style={{ '--i': itemIndex } as CSSProperties}
                  >
                    <TechnologyItem
                      name={tech.name}
                      logo={tech.logo}
                      info={infoMap[tech.name]}
                      invertDark={invertInDark.includes(tech.name)}
                      reveal={false}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Celular, telas baixas e movimento reduzido: grupos empilhados, cada título logo acima da sua grade
function TechStack({ groups, infoMap, countLabel }: GroupsProps) {
  return (
    <div className="shell space-y-[clamp(2.75rem,7vw,4.5rem)]">
      {groups.map(({ title, items }) => (
        <div key={title}>
          <div
            data-reveal="left"
            className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"
          >
            <h3 className="font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-none font-bold tracking-tight">
              {title}
            </h3>
            <p className="label text-muted-foreground">
              {pad(items.length)} / {countLabel}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((tech, index) => (
              <TechnologyItem
                key={tech.name}
                name={tech.name}
                logo={tech.logo}
                info={infoMap[tech.name]}
                invertDark={invertInDark.includes(tech.name)}
                style={revealDelay(index % STACK_COLUMNS, 90)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
