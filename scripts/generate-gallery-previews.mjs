import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const albums = JSON.parse(await readFile('src/data/albums.json', 'utf8'));
const paths = new Set(albums.map(album => album.coverSrc));
for (const file of await readdir('public/images')) if (/^car\d\.webp$/.test(file)) paths.add(`/images/${file}`);
for (const folder of ['genesis-coupe', 'geometry-dash']) {
  for (const file of await readdir(`public/images/${folder}`)) if (file.endsWith('.webp')) paths.add(`/images/${folder}/${file}`);
}
await mkdir('public/images/gallery-previews', { recursive: true });
const previews = {};
for (const path of paths) {
  const output = `/images/gallery-previews/${createHash('sha256').update(path).digest('hex').slice(0, 16)}.webp`;
  execFileSync('ffmpeg', ['-hide_banner','-loglevel','error','-y','-i',`public${path}`,'-frames:v','1','-vf',"scale='min(480,iw)':-1",'-quality','75',`public${output}`]);
  previews[path] = output;
}
await writeFile('src/data/gallery-previews.json', JSON.stringify(previews, null, 2) + '\n');
console.log(`Generated ${paths.size} static gallery previews.`);
