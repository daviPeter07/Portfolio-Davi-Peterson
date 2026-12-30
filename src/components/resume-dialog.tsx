'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Download, FileText, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useI18n } from '@/src/components/i18n-provider';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/src/components/ui/dialog';
import { resume } from '@/src/constants/resume';
import { cn } from '@/src/lib/utils';

const fill = (template: string, values: Record<string, number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

// Botão do currículo: abre as páginas como imagem, para a pessoa ler sem baixar nada,
// e deixa o download do PDF como uma escolha dentro da janela
export function ResumeDialog() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.resume;
  const [isZoomed, setIsZoomed] = useState(false);

  const total = resume.pages.length;
  const size = new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'kilobyte',
    maximumFractionDigits: 0,
  }).format(resume.bytes / 1024);
  const pageCount = fill(total === 1 ? t.pagesOne : t.pagesOther, { count: total });

  return (
    <Dialog onOpenChange={(open) => !open && setIsZoomed(false)}>
      <DialogTrigger asChild>
        <button type="button" data-magnetic className="btn btn-ghost">
          {dictionary.hero.secondaryCta}
          <FileText aria-hidden="true" className="size-4" />
        </button>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="flex h-[min(92svh,62rem)] w-[calc(100vw-1.5rem)] max-w-none flex-col gap-0 overflow-hidden rounded-none border-t-2 border-(--line) border-t-primary p-0 sm:max-w-3xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-(--line) py-4 pr-3 pl-5">
          <div>
            <DialogTitle className="font-display text-2xl leading-tight font-bold tracking-tight">
              {t.title}
            </DialogTitle>
            <DialogDescription className="mt-1">{t.description}</DialogDescription>
            <p className="label mt-3 text-muted-foreground">
              PDF · {pageCount} · {size}
            </p>
          </div>
          <DialogClose className="flex size-11 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">{t.close}</span>
          </DialogClose>
        </header>

        <div data-lenis-prevent className="flex-1 overflow-auto bg-foreground/[0.06] p-3 sm:p-6">
          <div
            onClick={() => setIsZoomed((current) => !current)}
            className={cn(
              'mx-auto flex flex-col gap-4',
              isZoomed ? 'w-[220%] cursor-zoom-out sm:w-[150%]' : 'w-full cursor-zoom-in'
            )}
          >
            {resume.pages.map((page, index) => (
              <Image
                key={page.src}
                src={page.src}
                width={page.width}
                height={page.height}
                alt={fill(t.pageAlt, { page: index + 1, total })}
                sizes="(min-width: 640px) 48rem, 100vw"
                className="h-auto w-full border border-black/10 bg-white"
              />
            ))}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-(--line) px-3 py-3 sm:px-5">
          <button
            type="button"
            aria-pressed={isZoomed}
            onClick={() => setIsZoomed((current) => !current)}
            className="btn btn-ghost"
          >
            {isZoomed ? t.zoomOut : t.zoomIn}
            {isZoomed ? (
              <ZoomOut aria-hidden="true" className="size-4" />
            ) : (
              <ZoomIn aria-hidden="true" className="size-4" />
            )}
          </button>
          <a href={resume.file} download className="btn btn-primary">
            {t.download}
            <Download aria-hidden="true" className="size-4" />
          </a>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
