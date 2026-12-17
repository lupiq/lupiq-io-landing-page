import {defineConfig} from '@playwright/test';
const baseURL = 'http://127.0.0.1:4338';
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 45000,
  use: {baseURL},
  projects: [
    {name: 'chrome', use: {browserName: 'chromium', channel: 'chrome'}},
    {name: 'firefox', use: {browserName: 'firefox'}},
    {name: 'webkit', use: {browserName: 'webkit'}},
  ],
  webServer: {
    command: 'pnpm preview --ignore-lock --host 127.0.0.1 --port 4338',
    url: baseURL,
    reuseExistingServer: true,
  },
});
