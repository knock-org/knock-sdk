// Copies libs/knock-chat/src/public-types.ts of knock-ui-monorepo to src/core/chat-types.ts, byte for byte: that file
// is the one definition of the headless chat types. `--check` fails when the copy differs, and skips when
// KNOCK_UI_DIR (the knock-ui-monorepo checkout) is not set, as in CI.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'src/core/chat-types.ts';
const check = process.argv.includes('--check');
const dir = process.env.KNOCK_UI_DIR;
if (!dir) {
  if (!check) throw new Error('set KNOCK_UI_DIR to a knock-ui-monorepo checkout');
  console.log('chat-types:check: skipped, KNOCK_UI_DIR is not set');
  process.exit(0);
}
const from = join(dir, 'libs/knock-chat/src/public-types.ts');
const source = readFileSync(from, 'utf8');

if (!check) {
  writeFileSync(OUT, source);
  console.log(`chat-types:sync: wrote ${OUT} from ${from}`);
} else if (readFileSync(OUT, 'utf8') !== source) {
  console.error(`${OUT} differs from ${from}: run npm run chat-types:sync and commit the diff`);
  process.exit(1);
} else {
  console.log(`chat-types:check: ${OUT} matches ${from}`);
}
