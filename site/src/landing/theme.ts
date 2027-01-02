// The light/dark switcher in the landing page's header. The docs have Starlight's own; both save the same choice under the
// same name. The page sets its first theme itself, in index.astro, before anything is drawn.
import { $ } from './dom.ts';

const KEY = 'starlight-theme';
const select = $<HTMLSelectElement>('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');

function apply(): void {
  document.documentElement.dataset.theme = select.value || (system.matches ? 'dark' : 'light');
  // The browser's own toolbar takes the paper color.
  $<HTMLMetaElement>('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  // Loaders drawn on a canvas only re-read their color when told to.
  for (const loader of document.querySelectorAll<HTMLElement & { refresh(): void }>('pleasant-hint')) loader.refresh();
}

select.addEventListener('change', () => {
  apply();
  try {
    localStorage.setItem(KEY, select.value); // '' is Auto, as in the docs
  } catch {
    /* not remembered; still applies to this page */
  }
});
system.addEventListener('change', apply);
