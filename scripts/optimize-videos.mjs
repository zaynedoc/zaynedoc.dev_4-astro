// Optional regeneration step. FFmpeg reads the authorized sibling source material.
import { readdir, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
const source = '../zaynedoc.dev_4/public/videos';
async function walk(directory) {
  for(const item of await readdir(directory,{withFileTypes:true})) {
    const path=join(directory,item.name);
    if(item.isDirectory()) { await walk(path); continue; }
    if(!item.name.endsWith('.mp4') || item.name==='1118.mp4') continue;
    const relative=path.slice(source.length).replaceAll('\\','/');
    if(!/^\/(projects|geometry-dash|opacity)\//.test(relative)) continue;
    const target=`public/videos${relative}`;
    await mkdir(dirname(target),{recursive:true});
    const width=relative.startsWith('/opacity/')?1600:1280;
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',path,'-map','0:v:0','-map','0:a?','-vf',`scale='min(${width},iw)':-2`,'-c:v','libx264','-preset','veryfast','-crf','23','-c:a','aac','-b:a','128k','-movflags','+faststart',target]);
    console.log(`Encoded ${relative}`);
  }
}
await walk(source);
