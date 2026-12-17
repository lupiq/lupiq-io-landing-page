import {readFileSync} from 'node:fs';
import {APP_VERSION} from '../src/app-version.ts';

const {version} = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(version) || version !== APP_VERSION) {
  throw new Error(
    `Expected the same stable version in package.json (${version}) and src/app-version.ts (${APP_VERSION})`,
  );
}
const ref = process.env.GITHUB_REF;
if (ref?.startsWith('refs/tags/') && ref !== `refs/tags/v${version}`) {
  throw new Error(`Tag ${ref} does not match v${version}`);
}
