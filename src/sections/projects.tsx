'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ArrowUpRight,
  Brain,
  CreditCard,
  Github,
  Hammer,
  Lock,
  QrCode,
  Terminal,
} from 'lucide-react';
import { SectionHead } from '@/src/components/effects/section-head';
import { useI18n } from '@/src/components/i18n-provider';
import { projectKinds, projects, type Project } from '@/src/constants/projects';
import { sectionIds } from '@/src/constants/section-ids';
import type { GithubRepo } from '@/src/lib/github-repos';
import { localeToHtmlLang } from '@/src/lib/i18n-config';
import { ScrollTrigger } from '@/src/lib/motion';
import { revealDelay } from '@/src/lib/reveal';

type ProjectsSectionProps = {
  repos: GithubRepo[];
};

const GITHUB_PROFILE = 'https://github.com/daviPeter07';

const PROJECT_ICONS = { Terminal, Brain, CreditCard, QrCode };

// A área fica oculta por enquanto; a IA e as respostas prontas continuam usando os repositórios
const SHOW_GITHUB_REPOS = false;

const twoDigits = (value: number) => String(value).padStart(2, '0');

const filterBy = (technology: string | null) =>
  technology ? projects.filter((p) => p.technologies.includes(technology)) : projects;

export function ProjectsSection({ repos }: ProjectsSectionProps) {
  const { dictionary, locale } = useI18n();
  const dateFormat = new Intl.DateTimeFormat(localeToHtmlLang[locale], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filterOptions = [
    { label: dictionary.common.all, value: null },
    ...['TypeScript', 'Python', 'Java', 'PHP', 'Go'].map((tech) => ({ label: tech, value: tech })),
  ];
  const filteredProjects = filterBy(activeFilter);

  // O filtro muda a altura da página; as animações de scroll precisam recalcular
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [activeFilter]);

  let position = 0;

  return (
    <section
      id={sectionIds.projects}
      className="section-pad border-y border-(--line) bg-foreground/[0.03]"
    >
      <div className="shell">
        <SectionHead
          before={dictionary.projects.titleBefore}
          accent={dictionary.projects.titleAccent}
        />

        {/* Filtro em palavras grandes: cada uma mostra quantos projetos tem e ganha
            um sublinhado ao passar o mouse; a ativa fica laranja */}
        <div
          role="group"
          data-reveal
          aria-label={dictionary.projects.filterLabel}
          className="flex flex-wrap items-baseline gap-x-[clamp(1.25rem,3vw,2.75rem)] gap-y-2"
        >
          {filterOptions.map(({ label, value }) => {
            const isActive = activeFilter === value;

            return (
              <button
                key={label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(value)}
                className={`filter-word group flex min-h-11 cursor-pointer items-start gap-1.5 font-display text-[clamp(1.35rem,2.5vw,2.25rem)] leading-none font-bold tracking-tight transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                  isActive ? 'text-primary-text' : 'text-foreground/40 hover:text-foreground'
                }`}
              >
                <span className="filter-word-text">{label}</span>
                <span className="label text-[0.65rem]">{twoDigits(filterBy(value).length)}</span>
              </button>
            );
          })}
        </div>

        {/* A chave refaz a lista a cada filtro, para os cards entrarem animados de novo */}
        <div key={activeFilter ?? 'all'}>
          {projectKinds.map((kind) => {
            const sectionProjects = filteredProjects.filter((project) => project.kind === kind);

            if (sectionProjects.length === 0) return null;

            return (
              <div key={kind}>
                <h3
                  data-reveal="left"
                  className="flex items-baseline justify-between gap-4 border-b border-foreground pt-[clamp(2.5rem,5vw,4rem)] pb-3"
                >
                  <span className="font-display text-lg font-bold tracking-tight uppercase">
                    {dictionary.projects.sections[kind]}
                  </span>
                  <span className="label text-muted-foreground">
                    {twoDigits(sectionProjects.length)}
                  </span>
                </h3>

                <div className="grid gap-x-6 gap-y-12 pt-8 md:grid-cols-2 xl:grid-cols-3">
                  {sectionProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                      position={++position}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {SHOW_GITHUB_REPOS && repos.length > 0 && (
          <div className="mt-16">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <h3 className="text-xl md:text-2xl font-semibold">
                {dictionary.projects.github.title}
              </h3>
              <a
                href={GITHUB_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary-text hover:underline"
              >
                <Github className="h-4 w-4" />
                {dictionary.projects.github.viewAll}
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {repos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.homepage ?? repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-2 border border-(--line) p-4 transition-colors hover:border-primary hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="font-semibold break-all">{repo.name}</span>
                  <span className="flex-1 text-sm text-muted-foreground line-clamp-3">
                    {repo.description}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {[repo.language, dateFormat.format(new Date(repo.pushedAt))]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

type ProjectMediaProps = {
  project: Project;
  title: string;
  sizes: string;
};

function ProjectMedia({ project, title, sizes }: ProjectMediaProps) {
  const Icon = PROJECT_ICONS[project.icon as keyof typeof PROJECT_ICONS];

  if (Icon) {
    return (
      <span className="flex size-full items-center justify-center bg-foreground/[0.06]">
        <Icon className="size-20 text-primary-text transition-transform duration-700 ease-out-expo group-hover/card:scale-125 group-hover/card:-rotate-6" />
      </span>
    );
  }

  if (!project.image) return null;

  return (
    <Image
      src={project.image}
      alt={title}
      fill
      sizes={sizes}
      className="object-cover object-top transition-transform duration-1000 ease-out-expo group-hover/card:scale-[1.06]"
    />
  );
}

type ProjectCardProps = {
  project: Project;
  // Posição dentro da seção, para a cascata de entrada
  index: number;
  // Número do projeto na lista inteira
  position: number;
};

// Colunas da grade no maior tamanho; a cascata de entrada recomeça a cada linha
const CARD_COLUMNS = 3;

// O card inteiro é clicável e leva ao site (ou ao código, quando não há site no ar).
// A seta no canto fica sempre à vista; no hover a imagem aproxima e sobe uma faixa laranja
// dizendo para onde o clique leva.
function ProjectCard({ project, index, position }: ProjectCardProps) {
  const { dictionary } = useI18n();
  const content = dictionary.projects.items[project.id as keyof typeof dictionary.projects.items];

  const codeLinks = project.code
    ? [{ label: dictionary.common.github, url: project.code }]
    : (project.repositories ?? []);
  const mainHref = project.demo ?? codeLinks[0]?.url;
  const mainLabel = project.demo ? dictionary.common.navigate : dictionary.common.github;
  // Com site no ar, o código vira link secundário; sem site, o primeiro repositório já é o principal
  const extraLinks = project.demo ? codeLinks : codeLinks.slice(1);

  return (
    <article
      data-reveal
      style={revealDelay(index % CARD_COLUMNS, 90)}
      className="group/card relative flex flex-col"
    >
      <div className="relative aspect-16/10 overflow-hidden bg-muted">
        <ProjectMedia
          project={project}
          title=""
          sizes="(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 100vw"
        />

        {mainHref ? (
          <>
            <span
              aria-hidden="true"
              className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-background text-foreground shadow-lg ring-1 ring-foreground/20 transition-[background-color,color,rotate,scale] duration-500 ease-out-expo group-hover/card:scale-110 group-hover/card:rotate-45 group-hover/card:bg-primary group-hover/card:text-primary-foreground"
            >
              <ArrowUpRight className="size-5" />
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-4 bg-primary px-5 py-3.5 font-medium text-primary-foreground transition-transform duration-500 ease-out-expo group-focus-within/card:translate-y-0 group-hover/card:translate-y-0"
            >
              {mainLabel}
              <ArrowUpRight className="size-5" />
            </span>
          </>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="label text-muted-foreground">{twoDigits(position)}</span>
          <span className="label truncate text-right text-muted-foreground">
            {project.technologies.slice(0, 3).join(' / ')}
          </span>
        </div>

        <h4 className="mt-3 font-display text-[clamp(1.5rem,2.2vw,2rem)] leading-tight font-bold tracking-tight transition-colors duration-300 group-hover/card:text-primary-text">
          {mainHref ? (
            // O ::after estica o link pelo card inteiro
            <a
              href={mainHref}
              target="_blank"
              rel="noopener noreferrer"
              className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {content.title}
              <span className="sr-only"> ({mainLabel})</span>
            </a>
          ) : (
            content.title
          )}
        </h4>

        <p className="mt-2 leading-relaxed text-muted-foreground">{content.description}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-(--line) px-2.5 py-0.5 font-mono text-xs tracking-wide"
            >
              {tech}
            </li>
          ))}
        </ul>

        {project.isPrivate || project.inDevelopment || extraLinks.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium">
            {project.isPrivate ? (
              <span className="inline-flex min-h-11 items-center gap-2 text-muted-foreground">
                <Lock aria-hidden="true" className="size-4" />
                {dictionary.common.privateSoftware}
              </span>
            ) : null}
            {project.inDevelopment ? (
              <span className="inline-flex min-h-11 items-center gap-2 text-muted-foreground">
                <Hammer aria-hidden="true" className="size-4" />
                {dictionary.common.inDevelopment}
              </span>
            ) : null}
            {/* Ficam acima do link esticado do card, para continuarem clicáveis */}
            {extraLinks.map(({ label, url }) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 inline-flex min-h-11 items-center gap-2 transition-colors duration-300 hover:text-primary-text focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Github aria-hidden="true" className="size-4" />
                <span className="link-line">{label}</span>
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
