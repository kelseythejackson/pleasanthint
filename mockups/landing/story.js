// The page every illustrated mockup tells, in the order a developer asks: what is it, why not a spinner, how do
// I add it, which one do I choose, does it work for everyone, and is it right for my app? Each mockup supplies the art.
{
const DOCS = 'https://kelseythejackson.github.io/quietcue/', LT = '&lt;', put = (sel, html, where = 'beforeend') => document.querySelector(sel)?.insertAdjacentHTML(where, html);
put('header', `<a class="brand" href="#top">QuietCue</a><nav aria-label="Main"><a href="${DOCS}">Docs</a><a class="wide" href="${DOCS}guides/loaders/">Loaders</a><a href="https://github.com/kelseythejackson/quietcue">GitHub</a><button data-pause>Pause motion</button></nav>`);
put('.copy', `<p class="lead">QuietCue is a free, open-source library for chat and agent apps. Tell it whether the AI is thinking, searching or writing, and the animation changes to match.</p>
 <div class="go"><a class="btn main" href="${DOCS}start/quick-start/">Read the quick start</a><span class="cmd"><code id="npm">npm install quietcue</code><button data-copy="#npm" aria-label="Copy the install command"><span class="word">Copy</span></button></span></div>`);
put('.demo', `<div class="chat" role="group" aria-label="Example chat"><p class="me">Find a quiet café near the station</p>
  <div class="now"><quiet-cue id="cue" state="thinking" size="44" decorative></quiet-cue><b id="say">Thinking</b></div>
  <p class="ans" id="ans"></p><button class="again" id="again" hidden>Try again</button></div>
 <div class="ctl"><p id="ask">What is the AI doing?</p><button id="play" hidden>Play it through</button><div class="keys" id="states" aria-labelledby="ask"></div></div>`);
const row = (what, state, says) => `<tr role="row"><th scope="row" role="rowheader">${what}</th><td role="cell"><span class="cell"><i class="spin" aria-hidden="true"></i>Loading…</span></td><td role="cell"><span class="cell"><quiet-cue state="${state}" size="44" decorative></quiet-cue>${says}</span></td></tr>`;
const step = (n, t, p) => `<li><div><h3>${n}. ${t}</h3><p>${p}</p></div><div class="code"><pre><code id="c${n}"></code></pre><button data-copy="#c${n}" aria-label="Copy step ${n}"><span class="word">Copy</span></button></div></li>`;
const GROUPS = [['For thinking', 'thinking', ['breath', 'orbit', 'ember']], ['For searching', 'searching', ['murmur', 'skim', 'sweep']], ['For writing', 'writing', ['tide', 'scribble', 'coil']], ['For anything else', '', ['blink', 'pond', 'hum']]];
put('main', `
<section class="why"><div class="hd"><h2>People can see what they’re waiting for</h2><p>AI answers often take a few seconds and several steps. A spinner looks the same at every one, even when something has gone wrong.</p></div>
 <table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">What the AI is doing</th><th scope="col" role="columnheader">With a spinner</th><th scope="col" role="columnheader">With QuietCue</th></tr></thead><tbody role="rowgroup">${row('Reading the question', 'thinking', 'Thinking')}${row('Looking things up', 'searching', 'Searching')}${row('Writing the answer', 'writing', 'Writing')}${row('Finished', 'done', 'Done').replace('<i class="spin" aria-hidden="true"></i>Loading…', 'The spinner disappears')}${row('Hit a problem', 'error', 'Something went wrong')}</tbody></table></section>
<section class="how" id="how"><div class="hd"><h2>Add it in three steps</h2><p>Your app already knows when the AI starts a tool or sends its first words. Pass that on as a state.</p></div>
 <div class="keys" id="kit" aria-label="Framework"></div>
 <ol>${step(1, 'Install it', 'All twelve loaders are 10.7 kB, or 6.8 kB with only one. No dependencies.')}${step(2, 'Put it on the page', 'Place it where the answer will appear.')}${step(3, 'Change the state', 'The old animation fades into the new one, and screen readers hear the change.')}</ol></section>
<section class="pick"><div class="hd"><h2>Choose how it looks</h2><p>Each state comes with a loader already. Swap in any of the twelve, and set the size, color and words.</p></div>
 <div class="types" id="types" role="radiogroup" aria-label="Loader">${GROUPS.map(([t, s, l], i) => `<div class="grp"><h3>${t}</h3><div>${l.map((v) => `<button role="radio" aria-checked="${v === 'orbit'}" tabindex="${v === 'orbit' ? 0 : -1}" data-v="${v}" data-s="${s}"><span class="face"><quiet-cue type="${v}" size="56" decorative></quiet-cue></span><b>${v[0].toUpperCase() + v.slice(1)}</b></button>`).join('')}</div></div>`).join('')}</div>
 <div class="code"><pre><code id="tline"></code></pre><button data-copy="#tline" aria-label="Copy the loader code"><span class="word">Copy</span></button></div></section>
<section class="all"><div class="hd"><h2>It works for everyone, by default</h2><p>QuietCue meets WCAG 2.1 AA, the common accessibility standard, for everything it draws and announces.</p></div>
 <div class="pair"><div class="mot"><h3>Holds still when asked</h3><p>Some people turn on reduced motion because movement makes them unwell. They get a still version, with nothing for you to set up.</p><div class="try"><quiet-cue id="calm" type="orbit" size="76" decorative></quiet-cue><button role="switch" aria-checked="false" id="rm"><i></i>Reduced motion</button></div></div>
 <div class="snd"><h3>Speaks each change once</h3><p>During one answer, someone using a screen reader hears:</p><ol class="said"><li>“Thinking”</li><li>“Searching”</li><li>“Writing”</li><li>“Done”</li></ol><p>An error interrupts. Everything else waits its turn.</p></div></div><div data-slot="still"></div></section>
<section class="fit"><h2>Is it right for your app?</h2><div class="pair"><div><h3>Use QuietCue when</h3><ul><li>Your AI takes a few seconds to answer</li><li>Your app knows which step it’s on</li><li>You use React, Vue, plain HTML or anything else</li></ul></div><div><h3>Use something else when</h3><ul><li>You know the percentage: use a progress bar</li><li>The wait is under a second: show nothing</li><li>A whole page is loading: use a skeleton, gray shapes that preview the layout</li></ul></div></div></section>
<section class="end"><div data-slot="end"></div><div class="last"><h2>Put it in your app</h2><div class="go"><a class="btn main" href="${DOCS}start/quick-start/">Read the quick start</a></div>
 <ul class="links"><li><a href="${DOCS}guides/streaming/">Connect it to a streaming answer</a></li><li><a href="${DOCS}guides/ai-sdk-chat/">Use it with the Vercel AI SDK</a></li><li><a href="${DOCS}guides/loaders/">Try every option in the playground</a></li><li><a href="${DOCS}accessibility/">Read the accessibility details</a></li></ul><p>MIT license. Works in current Chrome, Edge, Firefox and Safari.</p></div></section>`);

const CODE = {
  React: ['npm install quietcue', `import { QuietCue } from 'quietcue/react';\n\n<QuietCue state="thinking" />`, `// status: thinking, searching, writing, done or error\n<QuietCue state={status} />`],
  Vue: ['npm install quietcue', `import { QuietCue } from 'quietcue/vue';\n\n<QuietCue state="thinking" />`, `<!-- status: thinking, searching, writing, done or error -->\n<QuietCue :state="status" />`],
  'Web component': ['npm install quietcue', `import { defineElement } from 'quietcue';\ndefineElement();\n\n<quiet-cue state="thinking"></quiet-cue>`, `const cue = document.querySelector('quiet-cue');\ncue.setAttribute('state', 'searching');`],
  'Script tag': ['<script src="https://cdn.jsdelivr.net/npm/quietcue@1/dist/quietcue.umd.js"></' + 'script>', `<script>QuietCue.defineElement();</` + `script>\n\n<quiet-cue state="thinking"></quiet-cue>`, `const cue = document.querySelector('quiet-cue');\ncue.setAttribute('state', 'searching');`],
};
const ANSWER = 'The quietest is upstairs in the bookshop, five minutes away.';
const SAYS = { thinking: 'Thinking', searching: 'Searching nearby cafés', writing: 'Writing the answer', done: 'Done', error: 'Something went wrong' };
const LASTS = { thinking: 3, searching: 3.6, writing: 3.4, done: 4 };

// Runs the shared behavior. `show(state)` lets the page's robot follow the chat.
window.startStory = (show) => {
  const $ = (s) => document.querySelector(s), group = $('#states');
  let state = 'thinking', at = 0, auto = !calm;
  const words = ANSWER.split(' '), write = (n) => { const s = words.slice(0, n).join(' '); if ($('#ans').textContent !== s) $('#ans').textContent = s; };
  const mark = (v) => { for (const b of group.children) { b.setAttribute('aria-checked', b.dataset.v === v); b.tabIndex = b.dataset.v === v ? 0 : -1; } };
  const go = (v) => {
    state = v; at = 0; $('#cue').setAttribute('state', v); $('#say').textContent = SAYS[v]; $('.chat').dataset.state = v;
    $('#again').hidden = v !== 'error';
    if (v === 'error') $('#ans').textContent = 'The map didn’t load.'; else write(v === 'done' || (v === 'writing' && !auto && calm) ? 99 : 0);
    show(v);
  };
  const replay = () => { auto = true; $('#play').hidden = true; mark('thinking'); go('thinking'); };
  keyset(group, STATES, 'thinking', (v) => { auto = false; $('#play').hidden = calm; go(v); });
  $('#play').addEventListener('click', () => { replay(); group.firstChild.focus(); });
  $('#again').addEventListener('click', () => { replay(); group.firstChild.focus(); if (calm) { mark('done'); go('done'); } });
  run($('.demo'), (dt) => {
    at += dt; if (state === 'writing') write(Math.floor(at * 4));
    if (auto && at > LASTS[state]) { const n = { thinking: 'searching', searching: 'writing', writing: 'done', done: 'thinking' }[state]; mark(n); go(n); }
  });
  go('thinking');
  const code = (k) => CODE[k].forEach((c, i) => ($('#c' + (i + 1)).textContent = c));
  $('#kit').setAttribute('role', 'radiogroup'); $('#kit').innerHTML = Object.keys(CODE).map((k, i) => `<button role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-v="${k}">${k}</button>`).join('');
  radios($('#kit'), (b) => code(b.dataset.v)); code('React');
  // A selected tile changes color. Loaders drawn on a canvas only re-read their color when told to.
  const line = (b) => { for (const q of document.querySelectorAll('#types quiet-cue')) q.refresh(); const { v, s } = b.dataset; $('#tline').textContent = s ? `<quiet-cue state="${s}" loader-${s}="${v}"></quiet-cue>` : `<quiet-cue type="${v}"></quiet-cue>`; $('#calm')?.setAttribute('type', v); };
  radios($('#types'), line); line($('#types [aria-checked=true]'));
  // The system setting always wins, so the switch only shows it.
  if (calm) { $('#rm').setAttribute('aria-checked', 'true'); $('#rm').disabled = true; $('#rm').lastChild.textContent = 'Reduced motion is on in your settings'; }
  $('#rm').addEventListener('click', () => { const on = $('#rm').getAttribute('aria-checked') !== 'true'; $('#rm').setAttribute('aria-checked', on); $('#calm')?.setAttribute('reduced-motion', on ? 'true' : 'auto'); });
};
}
