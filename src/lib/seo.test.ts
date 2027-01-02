import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contact } from '@/src/constants/contact';
import { experiences } from '@/src/constants/experiences';
import { projects } from '@/src/constants/projects';
import { siteUrl } from '@/src/constants/site';
import { locales } from '@/src/lib/i18n-config';
import { getLlmsText } from '@/src/lib/llms-text';
import { getStructuredData } from '@/src/lib/structured-data';
import en from '@/src/locales/en.json';
import es from '@/src/locales/es.json';
import pt from '@/src/locales/pt.json';

const dictionaries = { pt, en, es };
const publicDir = join(process.cwd(), 'public');

describe('getLlmsText', () => {
  const text = getLlmsText(pt);

  it('lists every project and experience shown on the site', () => {
    for (const { id } of projects) {
      expect(text).toContain(pt.projects.items[id as keyof typeof pt.projects.items].title);
    }
    for (const { company } of experiences) expect(text).toContain(company);
    expect(text).not.toContain('undefined');
  });

  it('leaves out the e-mail and projects that are not on the site', () => {
    expect(text).not.toContain(contact.email);
    expect(text).not.toContain(pt.projects.items.mentorIA.title);
  });

  it('links to a resume that exists', () => {
    expect(text).toContain(`${siteUrl}/Davi%20Peterson.pdf`);
    expect(existsSync(join(publicDir, 'Davi Peterson.pdf'))).toBe(true);
  });
});

describe('getStructuredData', () => {
  it.each(locales)('describes the same person in %s', (locale) => {
    const [website, page, person] = getStructuredData(dictionaries[locale], locale)['@graph'];

    expect(person).toMatchObject({
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: 'Davi Peterson',
      jobTitle: dictionaries[locale].metadata.jobTitle,
      worksFor: { name: 'SyncForge' },
      sameAs: [contact.linkedin, contact.github],
    });
    expect(page).toMatchObject({
      url: `${siteUrl}/${locale}`,
      mainEntity: { '@id': person['@id'] },
      isPartOf: { '@id': website['@id'] },
    });
  });
});

describe('sitemap.xml', () => {
  it('lists the page of every locale', () => {
    const sitemap = readFileSync(join(publicDir, 'sitemap.xml'), 'utf8');
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

    expect(urls).toEqual(locales.map((locale) => `${siteUrl}/${locale}`));
  });
});
