import preview from './resume-preview.json';

// O PDF em public/ é o arquivo que a pessoa baixa. As imagens das páginas são geradas
// a partir dele por `pnpm resume:preview`, que também reescreve o resume-preview.json
export const resume = {
  file: preview.file,
  bytes: preview.bytes,
  pages: preview.pages,
};
