'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/src/components/theme-toggle';
import { useI18n } from '@/src/components/i18n-provider';
import { sectionIds, type SectionId } from '@/src/constants/section-ids';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/src/components/ui/select';
import { getLenis, scrollToTarget } from '@/src/lib/scroll';

const navSections: SectionId[] = [
  sectionIds.home,
  sectionIds.about,
  sectionIds.technologies,
  sectionIds.experience,
  sectionIds.projects,
  sectionIds.contact,
];

// A partir desta rolagem o cabeçalho some ao descer e volta ao subir
const HIDE_AFTER = 480;

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>(sectionIds.home);
  const lastScroll = useRef(0);
  const router = useRouter();
  const { dictionary, locale } = useI18n();

  useEffect(() => {
    const onScroll = () => {
      const scroll = window.scrollY;
      setIsScrolled(scroll > 16);
      setIsHidden(scroll > HIDE_AFTER && scroll > lastScroll.current);
      lastScroll.current = scroll;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Com o menu aberto a página por trás fica parada
  useEffect(() => {
    if (!isMenuOpen) return;

    getLenis()?.stop();
    document.body.style.overflow = 'hidden';

    return () => {
      getLenis()?.start();
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Fica marcada no menu a última seção que já passou do meio da tela. O observer só avisa
  // que alguma cruzou a linha: no desktop o hero é sticky e nunca sai da tela, então
  // esperar ele "entrar" de novo deixava "Sobre" marcado ao voltar para o topo
  useEffect(() => {
    const sections = navSections
      .map((id) => document.getElementById(id))
      .filter((section) => section !== null);

    const updateActiveSection = () => {
      const line = window.innerHeight * 0.45;
      const current = sections.findLast((section) => section.getBoundingClientRect().top <= line);
      setActiveSection((current?.id as SectionId) ?? sectionIds.home);
    };

    const observer = new IntersectionObserver(updateActiveSection, {
      rootMargin: '-45% 0px -55% 0px',
    });
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (sectionId: SectionId) => {
    setIsMenuOpen(false);
    // Espera o menu soltar a página antes de rolar
    requestAnimationFrame(() => scrollToTarget(sectionId));
  };

  const handleLocaleChange = (nextLocale: string) => {
    if (nextLocale !== locale) {
      router.push(`/${nextLocale}`);
    }
  };

  const localeOptions = {
    pt: { flag: 'PT', short: 'PT', label: dictionary.common.languages.pt },
    en: { flag: 'EN', short: 'EN', label: dictionary.common.languages.en },
    es: { flag: 'ES', short: 'ES', label: dictionary.common.languages.es },
  } as const;

  const currentLocale = localeOptions[locale];

  const localeBadgeClassName =
    'inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-primary/10 px-1.5 text-[10px] font-bold text-primary-text';

  const languageOptions = (
    <>
      <SelectItem value="pt">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className={localeBadgeClassName}>
            {localeOptions.pt.flag}
          </span>
          <span>{localeOptions.pt.label}</span>
        </span>
      </SelectItem>
      <SelectItem value="en">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className={localeBadgeClassName}>
            {localeOptions.en.flag}
          </span>
          <span>{localeOptions.en.label}</span>
        </span>
      </SelectItem>
      <SelectItem value="es">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className={localeBadgeClassName}>
            {localeOptions.es.flag}
          </span>
          <span>{localeOptions.es.label}</span>
        </span>
      </SelectItem>
    </>
  );

  return (
    <>
      <header
        className={`fixed top-0 z-50 w-full border-b transition-[translate,background-color,border-color] duration-500 ease-out-expo ${
          isHidden && !isMenuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          isScrolled && !isMenuOpen
            ? 'border-(--line) bg-background/75 backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <nav className="shell flex items-center justify-between gap-4 py-3">
          <button
            type="button"
            onClick={() => scrollToSection(sectionIds.home)}
            className="min-h-11 shrink-0 cursor-pointer font-display text-lg font-extrabold tracking-tight whitespace-nowrap uppercase sm:text-xl"
            aria-label={dictionary.nav.backToTopTitle}
            title={dictionary.nav.backToTopTitle}
          >
            {dictionary.common.siteName}
            <span className="text-primary-text">.</span>
          </button>

          {/* Desktop Navigation (show only on lg and above) */}
          <div className="hidden flex-1 items-center justify-center gap-[clamp(1rem,2.2vw,2.25rem)] lg:flex">
            {navSections.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                aria-current={activeSection === id ? 'true' : undefined}
                className={`link-line label min-h-11 cursor-pointer transition-colors duration-300 hover:text-foreground ${
                  activeSection === id ? 'text-primary-text' : 'text-muted-foreground'
                }`}
              >
                {dictionary.nav[id]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Select value={locale} onValueChange={handleLocaleChange}>
              <SelectTrigger
                size="sm"
                aria-label={dictionary.common.languageLabel}
                className="w-auto shrink-0 rounded-full px-2.5 data-[size=sm]:h-11 lg:data-[size=sm]:h-9"
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className={localeBadgeClassName}>
                    {currentLocale.short}
                  </span>
                  <span className="hidden truncate lg:inline">{currentLocale.label}</span>
                </span>
              </SelectTrigger>
              <SelectContent>{languageOptions}</SelectContent>
            </Select>

            {/* Mobile/Tablet (show below lg): as duas linhas viram um X */}
            <button
              type="button"
              aria-label={dictionary.common.menu}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="relative size-11 cursor-pointer rounded-full border border-(--line) lg:hidden"
            >
              <span
                className={`absolute top-1/2 right-3 left-3 h-px bg-current transition-transform duration-500 ease-out-expo ${
                  isMenuOpen ? 'rotate-45' : '-translate-y-1'
                }`}
              />
              <span
                className={`absolute top-1/2 right-3 left-3 h-px bg-current transition-transform duration-500 ease-out-expo ${
                  isMenuOpen ? '-rotate-45' : 'translate-y-1'
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Menu em tela cheia (below lg): desce como uma cortina e os itens sobem em cascata.
          Fica fora do header porque o blur e o translate dele prenderiam um filho "fixed". */}
      <div
        inert={!isMenuOpen}
        data-lenis-prevent
        className={`fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto bg-background px-(--pad) pt-24 pb-10 transition-[clip-path] duration-700 ease-out-expo lg:hidden ${
          isMenuOpen ? '[clip-path:inset(0)]' : '[clip-path:inset(0_0_100%_0)]'
        }`}
      >
        <ul className="border-t border-(--line)">
          {navSections.map((id, index) => (
            <li key={id} className="overflow-hidden border-b border-(--line)">
              <button
                type="button"
                onClick={() => scrollToSection(id)}
                aria-current={activeSection === id ? 'true' : undefined}
                style={{ transitionDelay: isMenuOpen ? `${150 + index * 60}ms` : '0ms' }}
                className={`display flex w-full cursor-pointer items-baseline gap-4 py-3 text-left text-[clamp(2rem,10vw,4.5rem)] transition-transform duration-700 ease-out-expo ${
                  isMenuOpen ? 'translate-y-0' : 'translate-y-full'
                } ${activeSection === id ? 'text-primary-text' : ''}`}
              >
                <span className="label text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {dictionary.nav[id]}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
