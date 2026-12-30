import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { defaultLocale, getDictionary, hasLocale } from '@/src/lib/i18n';

export const alt = 'Davi Peterson';
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

const SITE_HOST = 'davi-peterson.vercel.app';

// Cores do tema escuro do site
const BACKGROUND = '#0a0a0a';
const FOREGROUND = '#fafafa';
const MUTED = '#a3a3a3';
const ORANGE = '#e87d4a';

const PHOTO_WIDTH = 504;

// Linhas onduladas do fundo do site, bem discretas, só na área do texto
const WAVES = Array.from({ length: 8 }, (_, row) => {
  const baseY = 60 + row * 78;
  const points = Array.from({ length: 30 }, (_, step) => {
    const x = step * 26;
    const y = baseY + Math.sin(x * 0.006 + row * 0.7) * 16 + Math.sin(x * 0.015 + row * 1.4) * 6;
    return `${step === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`;
  });
  return points.join(' ');
});

type ImageProps = {
  params: Promise<{ locale: string }> | { locale: string };
};

// Imagem que aparece quando o link do portfólio é compartilhado: nome, cargo e foto
export default async function Image({ params }: ImageProps) {
  const { locale } = await params;
  const dictionary = await getDictionary(hasLocale(locale) ? locale : defaultLocale);

  // Os caminhos ficam escritos por extenso, com process.cwd(): é assim que o build
  // descobre que precisa levar esses arquivos junto com a rota
  const [archivoBold, archivoMedium, photo] = await Promise.all([
    readFile(join(process.cwd(), 'src/assets/og/Archivo-ExtraBold.ttf')),
    readFile(join(process.cwd(), 'src/assets/og/Archivo-Medium.ttf')),
    readFile(join(process.cwd(), 'public/davi-peterson.jpg')),
  ]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`;
  const [firstName, ...rest] = dictionary.common.siteName.split(' ');

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: '100%',
        height: '100%',
        backgroundColor: BACKGROUND,
        color: FOREGROUND,
        fontFamily: 'Archivo',
        fontWeight: 500,
      }}
    >
      <svg
        width={size.width - PHOTO_WIDTH}
        height={size.height}
        viewBox={`0 0 ${size.width - PHOTO_WIDTH} ${size.height}`}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {WAVES.map((path) => (
          <path key={path} d={path} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
        ))}
      </svg>

      <div
        style={{
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 0 68px 72px',
        }}
      >
        <div style={{ display: 'flex', fontSize: 24, letterSpacing: 1, color: MUTED }}>
          {SITE_HOST}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 98,
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: -3,
              textTransform: 'uppercase',
            }}
          >
            <div style={{ display: 'flex' }}>{firstName}</div>
            <div style={{ display: 'flex' }}>
              {rest.join(' ')}
              <span style={{ color: ORANGE }}>.</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 30,
              fontSize: 36,
              color: ORANGE,
            }}
          >
            {dictionary.common.role}
          </div>
        </div>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoSrc}
        alt=""
        width={PHOTO_WIDTH}
        height={size.height}
        style={{ objectFit: 'cover' }}
      />
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Archivo', data: archivoBold, weight: 800, style: 'normal' },
        { name: 'Archivo', data: archivoMedium, weight: 500, style: 'normal' },
      ],
    }
  );
}
