// The landing page's controls: copy buttons, the framework choice and the loader picker.
import { copyText } from '../scripts/copy.ts';
import '../scripts/loaders.ts'; // registers <pleasant-hint> and wires up "Pause motion"
import { radioGroup } from '../scripts/radio.ts';
import { $ } from './dom.ts';
import './chat.ts';
import './opened.ts';
import './theme.ts';

for (const b of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  b.addEventListener('click', () => copyText(b, $(b.dataset.copy ?? '').textContent?.trim() ?? ''));
}

radioGroup($('#frameworks'), (b) => {
  const lines: string[] = JSON.parse(b.dataset.code ?? '[]');
  for (const [i, line] of lines.entries()) $(`#step-${i + 1}`).textContent = line;
});

const tiles = document.querySelectorAll<HTMLElement & { refresh(): void }>('#loaders pleasant-hint');
radioGroup($('#loaders'), (b) => {
  // A chosen tile changes color. Loaders drawn on a canvas only re-read their color when told to.
  for (const loader of tiles) loader.refresh();
  $('#loader-code').textContent = b.dataset.code ?? '';
});

const states = document.querySelectorAll('#cues pleasant-hint');
const size = () => {
  for (const cue of states) cue.setAttribute('size', innerWidth > 900 ? '76' : '48');
};
size();
addEventListener('resize', size);
