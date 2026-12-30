import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resume } from '@/src/constants/resume';
import preview from '@/src/constants/resume-preview.json';

const publicFile = (path: string) => readFileSync(join(process.cwd(), 'public', path));

describe('resume preview', () => {
  it('was generated from the PDF that is offered for download', () => {
    const pdf = publicFile(resume.file);

    // Se falhar: o PDF foi trocado e a prévia ficou antiga. Rode `pnpm resume:preview`
    expect(createHash('sha256').update(pdf).digest('hex')).toBe(preview.sha256);
    expect(pdf.length).toBe(resume.bytes);
  });

  it('has an image with the recorded size for every page', () => {
    expect(resume.pages.length).toBeGreaterThan(0);

    for (const page of resume.pages) {
      const header = publicFile(page.src).subarray(16, 24);

      expect(header.readUInt32BE(0)).toBe(page.width);
      expect(header.readUInt32BE(4)).toBe(page.height);
    }
  });
});
