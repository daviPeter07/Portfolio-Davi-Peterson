import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { projects } from '@/src/constants/projects';

describe('projects', () => {
  it('links the billing gateway to its repository in the SyncForge organization', () => {
    const gateway = projects.find(({ id }) => id === 'billingGateway');

    expect(gateway?.code).toBe('https://github.com/Syncforge-Company/gateway-golang');
    expect(gateway?.technologies).toContain('Go');
  });

  it('links the payment checkout to its Angular repository', () => {
    const checkout = projects.find(({ id }) => id === 'paymentCheckout');

    expect(checkout?.code).toBe('https://github.com/Syncforge-Company/checkout-angular');
    expect(checkout?.technologies).toContain('Angular');
  });

  it('splits the projects into products, systems, sites and personal projects', () => {
    const idsOf = (kind: string) =>
      projects.filter((project) => project.kind === kind).map(({ id }) => id);

    expect(idsOf('product')).toEqual(['operis', 'masterMind', 'contaCloud', 'residuum']);
    expect(idsOf('system')).toEqual(['billingGateway', 'paymentCheckout', 'petzin']);
    expect(idsOf('site')).toEqual(['dgComputerSite', 'espacoDaVivi', 'syncForge', 'maucco']);
    expect(idsOf('personal')).toEqual(['leaf', 'quelyBlog', 'daviPKit']);
  });

  it('links Operis to its live page only, since its code is closed', () => {
    const operis = projects.find(({ id }) => id === 'operis');

    expect(operis?.demo).toBe('https://www.dgcomputer.com.br/operis/');
    expect(operis?.code).toBeUndefined();
  });

  it('lists Leaf right after Maucco, with its code link', () => {
    const ids = projects.map(({ id }) => id);
    const leaf = projects.find(({ id }) => id === 'leaf');

    expect(ids.indexOf('leaf')).toBe(ids.indexOf('maucco') + 1);
    expect(leaf?.code).toBe('https://github.com/daviPeter07/leaf');
  });

  it('points every image at a file in public', () => {
    for (const { image } of projects) {
      if (image) {
        expect(existsSync(join(process.cwd(), 'public', image))).toBe(true);
      }
    }
  });
});
