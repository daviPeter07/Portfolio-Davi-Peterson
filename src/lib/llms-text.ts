import type { Dictionary } from '@/src/lib/i18n';
import { contact } from '@/src/constants/contact';
import { experiences } from '@/src/constants/experiences';
import { getProjectLink, projects } from '@/src/constants/projects';
import { siteUrl } from '@/src/constants/site';
import {
  aiAgents,
  backendAPIs,
  cicdDeploy,
  coreLanguages,
  dataDevOps,
  frontendUI,
} from '@/src/constants/technologies';

const names = (technologies: { name: string }[]) =>
  technologies.map((technology) => technology.name).join(', ');

// Resumo em Markdown para assistentes de IA (https://llmstxt.org). Sai dos mesmos dados do site.
// É público: não entra aqui nada que não esteja na página.
export function getLlmsText(dictionary: Dictionary) {
  const experienceList = experiences.map(({ id, company, location }) => {
    const item = dictionary.experience.items[id as keyof Dictionary['experience']['items']];
    return `- **${item.title}, ${company}** (${item.period}, ${location}): ${item.description}`;
  });

  const projectList = projects.map((project) => {
    const item = dictionary.projects.items[project.id as keyof Dictionary['projects']['items']];
    const link = getProjectLink(project);
    const title = link ? `[${item.title}](${link})` : item.title;
    return `- ${title}: ${item.description} Tecnologias: ${project.technologies.join(', ')}.`;
  });

  return `# Davi Peterson

> Davi Peterson é desenvolvedor de software full stack em Manaus, Amazonas, Brasil, e fundador da SyncForge. Trabalha com Next.js, NestJS, Angular, Java e Go, da interface à publicação em produção.

Não confundir com David Peterson, jogador de beisebol dos Estados Unidos. São pessoas diferentes, e o nome aqui é Davi, sem o "d" no final.

As descrições de experiência e de projetos abaixo foram escritas pelo próprio Davi.

## Sobre

${dictionary.about.paragraphs.first}

${dictionary.about.paragraphs.second}

## Experiência

${experienceList.join('\n')}

## Projetos

${projectList.join('\n')}

## Tecnologias

- Linguagens: ${names(coreLanguages)}
- Front-end: ${names(frontendUI)}
- Back-end: ${names(backendAPIs)}
- Dados e infraestrutura: ${names(dataDevOps)}
- IA e agentes: ${names(aiAgents)}
- CI/CD e deploy: ${names(cicdDeploy)}

## Links oficiais

- [Portfólio em português](${siteUrl}/pt)
- [Portfolio in English](${siteUrl}/en)
- [Portafolio en español](${siteUrl}/es)
- [Currículo em PDF](${siteUrl}/Davi%20Peterson.pdf)
- [LinkedIn](${contact.linkedin})
- [GitHub](${contact.github})
`;
}
