import { readFile, rm, writeFile } from 'node:fs/promises';
const files = [
  'src/features/legacy-app/icons.js',
  'src/features/legacy-app/base-app.js',
  'src/features/legacy-app/morrow.js',
  'src/features/legacy-app/overrides.js',
  'src/features/legacy-app/soundscape.js',
  'src/features/legacy-app/pro.js',
  'src/features/legacy-app/voice.js',
  'src/features/legacy-app/play.js',
  'src/features/legacy-app/tools.js',
  'src/features/legacy-app/helper.js',
  'src/features/legacy-app/together.js',
  'src/features/legacy-app/watch.js',
];
const source = await Promise.all(files.map((file) => readFile(file, 'utf8')));
await writeFile('public/js/morrow-app.js', source.join('\n'));
for (const file of ['public/js/base-app.js', 'public/js/morrow.js', 'public/js/morrow-overrides.js']) {
  await rm(file, { force: true });
}
