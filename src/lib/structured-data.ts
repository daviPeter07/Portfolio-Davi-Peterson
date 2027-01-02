import type { Dictionary } from '@/src/lib/i18n';
import { defaultLocale, type Locale } from '@/src/lib/i18n-config';
import { contact } from '@/src/constants/contact';
import { experiences } from '@/src/constants/experiences';
import { siteUrl } from '@/src/constants/site';
import { backendAPIs, coreLanguages, dataDevOps, frontendUI } from '@/src/constants/technologies';

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

// Diz aos buscadores quem é o Davi, para não confundirem com outras pessoas de nome parecido.
// A pessoa tem o mesmo @id nos três idiomas, porque é a mesma entidade.
export function getStructuredData(dictionary: Dictionary, locale: Locale) {
  const company = experiences.find((experience) => experience.isCurrent);
  const pageUrl = `${siteUrl}/${locale}`;
  const technologies = [...coreLanguages, ...frontendUI, ...backendAPIs, ...dataDevOps];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: dictionary.common.siteName,
        url: siteUrl,
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: dictionary.metadata.title,
        description: dictionary.metadata.description,
        inLanguage: locale,
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: dictionary.common.siteName,
        url: `${siteUrl}/${defaultLocale}`,
        image: `${siteUrl}/davi-peterson.jpg`,
        email: `mailto:${contact.email}`,
        jobTitle: dictionary.metadata.jobTitle,
        description: dictionary.metadata.description,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Manaus',
          addressRegion: 'AM',
          addressCountry: 'BR',
        },
        ...(company && {
          worksFor: {
            '@type': 'Organization',
            name: company.company,
            url: company.url,
            founder: { '@id': personId },
          },
        }),
        knowsAbout: [...new Set(technologies.map((technology) => technology.name))],
        sameAs: [contact.linkedin, contact.github],
      },
    ],
  };
}
