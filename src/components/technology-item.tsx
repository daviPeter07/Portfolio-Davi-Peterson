'use client';

import type { CSSProperties } from 'react';
import Image from 'next/image';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/src/components/ui/hover-card';
import { Popover, PopoverContent, PopoverTrigger } from '@/src/components/ui/popover';
import { useI18n } from '@/src/components/i18n-provider';
import { useIsMobile } from '@/src/hooks/use-mobile';

type TechnologyItemProps = {
  name: string;
  logo: string;
  info?: { desc: string; url: string };
  invertDark?: boolean;
  style?: CSSProperties;
  // Desligue quando quem usa o item cuida da própria animação de entrada
  reveal?: boolean;
};

// Logos que precisam de uma base branca para aparecer bem no tema escuro e no hover laranja
const LOGOS_ON_PLATE = ['NativeWind', 'AWS', 'n8n'];

export function TechnologyItem({
  name,
  logo,
  info,
  invertDark,
  style,
  reveal = true,
}: TechnologyItemProps) {
  const isMobile = useIsMobile();
  const { dictionary } = useI18n();

  const content = (
    <div className="space-y-2">
      <div className="text-sm font-semibold">{name}</div>
      {info?.desc && <p className="text-sm text-muted-foreground">{info.desc}</p>}
      {info?.url && (
        <a
          href={info.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary-text hover:underline"
        >
          {dictionary.common.documentation}
        </a>
      )}
    </div>
  );

  const logoClassName =
    'origin-bottom-left transition-transform duration-500 ease-out-expo group-hover:scale-110 group-hover:-rotate-6';

  const item = (
    <div
      title={name}
      data-reveal={reveal ? 'clip' : undefined}
      style={style}
      className="fill-hover group flex h-full min-h-36 cursor-default flex-col justify-between gap-6 border border-(--line) bg-background p-4 select-none"
    >
      {LOGOS_ON_PLATE.includes(name) ? (
        <span
          className={`flex size-14 items-center justify-center overflow-hidden rounded-md bg-white p-1 ${logoClassName}`}
        >
          <Image
            src={logo}
            alt=""
            width={44}
            height={44}
            className="h-full w-full object-contain"
          />
        </span>
      ) : (
        <Image
          src={logo}
          alt=""
          width={56}
          height={56}
          className={`size-14 object-contain ${logoClassName} ${invertDark ? 'dark:invert dark:brightness-0 dark:group-hover:invert-0' : ''}`}
        />
      )}
      <span className="min-w-0 text-sm leading-tight font-semibold">{name}</span>
    </div>
  );

  if (isMobile) {
    return (
      <Popover>
        <PopoverTrigger asChild>{item}</PopoverTrigger>
        <PopoverContent sideOffset={8} align="center">
          {content}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <HoverCard openDelay={100} closeDelay={100}>
      <HoverCardTrigger asChild>{item}</HoverCardTrigger>
      <HoverCardContent sideOffset={8} align="center">
        {content}
      </HoverCardContent>
    </HoverCard>
  );
}
