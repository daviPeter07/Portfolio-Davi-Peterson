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

// Cores do tema escuro do site
const BACKGROUND = '#0a0a0a';
const FOREGROUND = '#fafafa';
const ORANGE = '#e87d4a';

const PHOTO_SIZE = 228;

// Linhas onduladas do fundo do site, bem discretas. As alturas foram escolhidas para
// nenhuma linha passar por trás do nome ou do cargo
const WAVE_ROWS = [34, 104, 174, 244, 574, 618];
const WAVES = WAVE_ROWS.map((baseY, row) => {
  const points = Array.from({ length: 48 }, (_, step) => {
    const x = step * 26;
    const y = baseY + Math.sin(x * 0.006 + row * 0.7) * 16 + Math.sin(x * 0.015 + row * 1.4) * 6;
    return `${step === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`;
  });
  return points.join(' ');
});

type ImageProps = {
  params: Promise<{ locale: string }> | { locale: string };
};

// Imagem que aparece quando o link do portfólio é compartilhado: foto, nome e cargo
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

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: BACKGROUND,
        color: FOREGROUND,
        fontFamily: 'Archivo',
        fontWeight: 500,
      }}
    >
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {WAVES.map((path) => (
          <path key={path} d={path} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
        ))}
      </svg>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoSrc}
        alt=""
        width={PHOTO_SIZE}
        height={PHOTO_SIZE}
        style={{ objectFit: 'cover', borderRadius: PHOTO_SIZE / 2 }}
      />

      <div
        style={{
          display: 'flex',
          marginTop: 40,
          fontSize: 104,
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: -3,
          textTransform: 'uppercase',
        }}
      >
        {dictionary.common.siteName}
        <span style={{ color: ORANGE }}>.</span>
      </div>

      <div style={{ display: 'flex', marginTop: 18, fontSize: 38, color: ORANGE }}>
        {dictionary.common.role}
      </div>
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
