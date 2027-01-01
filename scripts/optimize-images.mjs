import sharp from 'sharp';
import { readdir, readFile, writeFile, mkdir, stat, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const manifest = {};
const output = 'public/images/optimized';
const force = process.argv.includes('--force');
let generated = 0;
let reused = 0;
async function exists(path) {
  try { const file=await stat(path); return file.isFile() && file.size > 0; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}
await mkdir(output,{recursive:true});
async function walk(directory) {
  for(const item of await readdir(directory,{withFileTypes:true})) {
    const path = join(directory,item.name);
    if(item.isDirectory()) {
      if(!['optimized','gallery-previews'].includes(item.name)) await walk(path);
      continue;
    }
    if(!/\.(png|jpe?g|webp)$/i.test(item.name)) continue;
    const data = await readFile(path);
    const metadata = await sharp(data).metadata();
    if(!metadata.width || !metadata.height) continue;
    const url = '/' + path.replaceAll('\\','/').replace(/^public\//,'');
    const digest = createHash('sha256').update(data).digest('hex').slice(0,16);
    const widths = [128,256,320,640,960,1280,1920].filter(width=>width<metadata.width);
    widths.push(metadata.width);
    const variants=[];
    for(const width of widths) {
      const file=`${digest}-${width}.webp`;
      const destination=`${output}/${file}`;
      if (!force && await exists(destination)) {
        reused++;
      } else {
        await sharp(data).rotate().resize({width,withoutEnlargement:true}).webp({quality:85,effort:4}).toFile(`${destination}.tmp`);
        await rename(`${destination}.tmp`,destination);
        generated++;
      }
      variants.push({width,src:`/images/optimized/${file}`});
    }
    manifest[url]={width:metadata.width,height:metadata.height,variants};
  }
}
await walk('public/images');
await walk('public/videos/opacity');
await writeFile('src/data/images.generated.json',JSON.stringify(manifest,null,2)+'\n');
console.log(`Processed ${Object.keys(manifest).length} images. Generated ${generated} variants and reused ${reused}.`);
