import { getDictionary } from '@/src/lib/i18n';
import { getLlmsText } from '@/src/lib/llms-text';

export const dynamic = 'force-static';

export async function GET() {
  return new Response(getLlmsText(await getDictionary('pt')), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
