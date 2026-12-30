'use client';

import { useRef } from 'react';
import { ArrowUp, ArrowUpRight, Heart } from 'lucide-react';
import { useI18n } from '@/src/components/i18n-provider';
import { sectionIds, type SectionId } from '@/src/constants/section-ids';
import { gsap, MOTION_QUERY, useGSAP } from '@/src/lib/motion';
import { scrollToTarget } from '@/src/lib/scroll';

const quickLinks: SectionId[] = [
  sectionIds.home,
  sectionIds.about,
  sectionIds.projects,
  sectionIds.contact,
];

export function Footer() {
  const { dictionary } = useI18n();
  const rootRef = useRef<HTMLElement>(null);

  // O nome em contorno vai se enchendo de laranja conforme o fim da página se aproxima
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERY, () => {
        gsap.fromTo(
          '[data-footer-fill]',
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            ease: 'none',
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top 85%',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      });
    },
    { scope: rootRef }
  );

  const mailHref = `mailto:davipetersondev173@gmail.com?subject=${encodeURIComponent(
    dictionary.footer.mailSubject
  )}&body=${encodeURIComponent(dictionary.footer.mailBody)}`;

  const socialLinks = [
    { label: dictionary.common.github, href: 'https://github.com/daviPeter07', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/davipeterson/', external: true },
    { label: dictionary.common.sendEmail, href: mailHref, external: false },
  ];

  return (
    <footer ref={rootRef} className="overflow-hidden border-t border-(--line)">
      <div className="shell pt-[clamp(3rem,6vw,5rem)] pb-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <h3 className="font-display text-2xl font-bold tracking-tight">
              {dictionary.common.siteName}
              <span className="text-primary-text">.</span>
            </h3>
            <p className="mt-3 max-w-sm leading-relaxed text-muted-foreground">
              {dictionary.footer.description}
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="label mb-3 text-muted-foreground">{dictionary.footer.quickLinks}</h4>
            <ul>
              {quickLinks.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => scrollToTarget(id)}
                    className="link-line min-h-9 cursor-pointer transition-colors duration-300 hover:text-primary-text"
                  >
                    {dictionary.nav[id]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="label mb-3 text-muted-foreground">{dictionary.footer.social}</h4>
            <ul>
              {socialLinks.map(({ label, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="link-line inline-flex min-h-9 items-center gap-1 transition-colors duration-300 hover:text-primary-text"
                  >
                    {label}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="display relative mt-[clamp(2rem,5vw,4rem)] w-fit text-[10.3vw] leading-[0.9] whitespace-nowrap select-none"
        >
          <span className="outline-text">{dictionary.common.siteName}</span>
          <span
            data-footer-fill
            className="absolute inset-0 text-primary motion-reduce:hidden"
            style={{ clipPath: 'inset(0 100% 0 0)' }}
          >
            {dictionary.common.siteName}
          </span>
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-(--line) pt-6 pr-24">
          <p className="label flex flex-wrap items-center gap-2 text-muted-foreground">
            {dictionary.footer.madeWith} <Heart className="size-3.5 text-red-500" />{' '}
            {dictionary.footer.andCoffee} {dictionary.common.siteName} © {new Date().getFullYear()}
          </p>

          <button
            type="button"
            data-magnetic
            onClick={() => scrollToTarget(0)}
            className="label group inline-flex min-h-11 cursor-pointer items-center gap-2 text-muted-foreground transition-colors duration-300 hover:text-primary-text"
          >
            {dictionary.common.backToTop}
            <ArrowUp
              aria-hidden="true"
              className="size-4 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
