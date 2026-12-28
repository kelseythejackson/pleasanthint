// The code in "Add it in three steps", one set for each framework. site/scripts/check-site.mjs pastes the script-tag
// version into a blank page and checks that it works.
const element = {
  use: `<pleasant-hint state="thinking"></pleasant-hint>`,
  change: `const hint = document.querySelector('pleasant-hint');
hint.setAttribute('state', 'searching');`,
};

export const samples: Record<string, [install: string, use: string, change: string]> = {
  React: [
    'npm install pleasanthint',
    `import { PleasantHint } from 'pleasanthint/react';

<PleasantHint state="thinking" />`,
    `// status: thinking, searching, writing, done or error
<PleasantHint state={status} />`,
  ],
  Vue: [
    'npm install pleasanthint',
    `import { PleasantHint } from 'pleasanthint/vue';

<PleasantHint state="thinking" />`,
    `<!-- status: thinking, searching, writing, done or error -->
<PleasantHint :state="status" />`,
  ],
  'Web component': [
    'npm install pleasanthint',
    `import { defineElement } from 'pleasanthint';
defineElement();

${element.use}`,
    element.change,
  ],
  'Script tag': [
    `<script src="https://cdn.jsdelivr.net/npm/pleasanthint@1/dist/pleasanthint.umd.js"></script>`,
    `<script>PleasantHint.defineElement();</script>

${element.use}`,
    element.change,
  ],
};
