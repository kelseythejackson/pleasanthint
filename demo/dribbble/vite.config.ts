import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url));

// The robot's code imports the library by name, as the docs site does. Point it at the source, so the video shows the current loaders.
export default defineConfig({
  resolve: { alias: [{ find: /^pleasanthint$/, replacement: `${root}src/index.ts` }] },
  server: { fs: { allow: [root] } },
});
