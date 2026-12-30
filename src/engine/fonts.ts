import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/playfair-display/latin-700.css';
import { continueRender, delayRender } from 'remotion';

export const SANS = 'Inter, sans-serif';
export const DISPLAY = '"Playfair Display", serif';

if (typeof document !== 'undefined') {
  const handle = delayRender('memuat font');
  Promise.all(['500 30px Inter', '600 30px Inter', '700 80px "Playfair Display"'].map((f) => document.fonts.load(f)))
    .then((r) => {
      if (r.some((x) => x.length === 0)) throw new Error('Font tidak ditemukan');
      continueRender(handle);
    });
}
