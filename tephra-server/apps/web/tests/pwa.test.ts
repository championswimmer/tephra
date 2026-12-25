// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url));

describe('installable web app', () => {
  const manifest = JSON.parse(read('public/manifest.webmanifest').toString()) as {
    display: string;
    start_url: string;
    icons: { src: string; sizes: string; purpose: string }[];
  };

  it('is linked from the page and launches standalone', () => {
    expect(read('index.html').toString()).toContain('href="/manifest.webmanifest"');
    expect(manifest).toMatchObject({ display: 'standalone', start_url: '/' });
  });

  it('ships icons at their declared sizes', () => {
    for (const icon of manifest.icons) {
      const png = read(`public${icon.src}`);
      // PNG IHDR: width and height at bytes 16 and 20.
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(icon.sizes);
    }
    expect(manifest.icons.map((i) => i.purpose)).toContain('maskable');
    expect(existsSync(new URL('../public/icons/apple-touch-icon.png', import.meta.url))).toBe(true);
  });
});
