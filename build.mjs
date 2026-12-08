import {mkdir, readFile, writeFile} from 'node:fs/promises';
const [html, worker, catalog] = await Promise.all(
  ['src/index.html', 'src/worker.js', 'src/exhibitions.txt'].map(path => readFile(path, 'utf8'))
);
const events = catalog.trim().split('\n').map(row => {
  const [id,name,original,city,venue,topics,from,to,url,format,anchor,note] = row.split('|');
  if (!url?.startsWith('https://') || !name || !topics || !!from !== !!to) throw new Error('Invalid listing: ' + id);
  return {id,name,original,city,venue,topics:topics.split(' '),from,to,url,format,anchor,note,
    region:city.startsWith('臺灣') ? '國內' : '國外'};
});
await mkdir('dist/server', {recursive:true});
await writeFile('dist/server/index.js',
  'const page = ' + JSON.stringify(html) + ';\nconst catalog = ' + JSON.stringify(events) + ';\n' + worker
);
