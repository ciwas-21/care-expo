import './build.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {default:worker,refreshExhibitions} = await import('./dist/server/index.js');
const html = await (await worker.fetch(new Request('https://local.invalid/'),{},{})).text();
const cacheFile = '.sync-cache/exhibitions.json';
const previous = await readFile(cacheFile,'utf8').then(JSON.parse).catch(()=>undefined);
let built = html.replace(/\nload\(\);\n<\/script>/,'\n</script>')
  .replace('網站開啟時自動檢查已接入的官方來源。','已接入的官方來源由 GitHub Actions 定期檢查。');
if (process.argv.includes('--sync')) {
  const listings = await refreshExhibitions(previous);
  const serialized = JSON.stringify(listings);
  await mkdir('.sync-cache',{recursive:true});
  await writeFile(cacheFile,serialized);
  built = built.replace(/^const initial = .*;$/m,()=> 'const initial = '+serialized.replaceAll('<','\\u003c')+';');
}
await mkdir('site',{recursive:true});
await writeFile('site/index.html',built);
