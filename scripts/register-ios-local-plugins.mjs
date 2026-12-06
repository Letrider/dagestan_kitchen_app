import { readFile, writeFile } from 'node:fs/promises';

const capacitorConfigPath = new URL(
  '../ios/App/App/capacitor.config.json',
  import.meta.url,
);
const localPlugins = [
  'CookingLiveActivityPlugin',
  'YandexAdsPlugin',
  'YandexInlineBannerAdsPlugin',
];

const config = JSON.parse(await readFile(capacitorConfigPath, 'utf8'));
const packageClassList = Array.isArray(config.packageClassList)
  ? config.packageClassList
  : [];

for (const plugin of localPlugins) {
  if (!packageClassList.includes(plugin)) {
    packageClassList.splice(
      Math.max(packageClassList.length - 1, 0),
      0,
      plugin,
    );
  }
}

config.packageClassList = packageClassList;

await writeFile(capacitorConfigPath, `${JSON.stringify(config, null, '\t')}\n`);
