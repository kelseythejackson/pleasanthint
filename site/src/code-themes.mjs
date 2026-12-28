// The colors in code samples: one green ink on a blue panel. Weight and gray do the work of color: names and
// keywords are bold, comments are gray and anything plain is the text color.
// The highlighter can't read CSS variables, so these repeat the colors in styles/theme.css.
const theme = (name, type, { ink, text, gray, pale }) => ({
  name,
  type,
  colors: { 'editor.background': pale, 'editor.foreground': text },
  tokenColors: [
    { settings: { foreground: text } },
    { scope: ['entity', 'string', 'punctuation.definition.string', 'markup'], settings: { foreground: ink } },
    { scope: ['variable.parameter.function'], settings: { foreground: text } },
    {
      scope: ['keyword', 'storage', 'constant', 'support', 'entity.name.tag', 'meta.property-name', 'variable.other.constant'],
      settings: { foreground: ink, fontStyle: 'bold' },
    },
    { scope: ['comment', 'punctuation.definition.comment', 'string.comment'], settings: { foreground: gray } },
  ],
});

export const codeThemes = [
  theme('pleasanthint-night', 'dark', { ink: '#c3d6c8', text: '#e6dfd4', gray: '#b5ac9f', pale: '#27333c' }),
  theme('pleasanthint-day', 'light', { ink: '#3f5a4c', text: '#2f2b26', gray: '#5f584f', pale: '#e2eaf0' }),
];
