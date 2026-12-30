// Gera a prévia do currículo mostrada no site: uma imagem por página do PDF.
// Uso: pnpm resume:preview, sempre que o PDF em public/ for trocado.
// Precisa do pdftoppm (pacote poppler-utils no Linux, poppler no macOS).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PDF_NAME = 'Davi Peterson.pdf';
const DPI = 150;

const root = process.cwd();
const pdfPath = join(root, 'public', PDF_NAME);
const outputDir = join(root, 'public', 'resume');
const manifestPath = join(root, 'src', 'constants', 'resume-preview.json');

const pdf = readFileSync(pdfPath);

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

try {
  execFileSync('pdftoppm', ['-png', '-r', String(DPI), pdfPath, join(outputDir, 'page')], {
    stdio: 'inherit',
  });
} catch (error) {
  console.error('Não foi possível rodar o pdftoppm. Instale o poppler-utils e tente de novo.');
  throw error;
}

const pageNumber = (name) => Number(name.match(/page-(\d+)\.png$/)?.[1]);

const pages = readdirSync(outputDir)
  .filter((name) => /^page-\d+\.png$/.test(name))
  .sort((a, b) => pageNumber(a) - pageNumber(b))
  .map((name) => {
    // Largura e altura ficam no cabeçalho do PNG (bloco IHDR)
    const header = readFileSync(join(outputDir, name)).subarray(16, 24);
    return {
      src: `/resume/${name}`,
      width: header.readUInt32BE(0),
      height: header.readUInt32BE(4),
    };
  });

if (pages.length === 0) {
  throw new Error('O pdftoppm não gerou nenhuma página.');
}

const manifest = {
  file: `/${PDF_NAME}`,
  sha256: createHash('sha256').update(pdf).digest('hex'),
  bytes: pdf.length,
  pages,
};

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Prévia gerada: ${pages.length} página(s) em public/resume.`);
