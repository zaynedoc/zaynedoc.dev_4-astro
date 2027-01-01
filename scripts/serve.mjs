import express from 'express';
import compression from 'compression';
import { handler } from '../dist/server/entry.mjs';
import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import deployment from '../vercel.json' with { type: 'json' };
const clientRoot=resolve('dist/client');
const pages=new Map((await readdir(clientRoot,{recursive:true}))
  .filter(file=>file.replaceAll('\\','/').endsWith('index.html'))
  .map(file=>['/'+file.replaceAll('\\','/').slice(0,-10).replace(/\/$/,''),file]));
const app=express();
app.disable('x-powered-by');
app.use(compression());
app.use((request,response,next)=>{
  const redirect=deployment.redirects.find(rule=>rule.source===request.path);
  if(redirect) return response.redirect(redirect.permanent ? 308 : 307,redirect.destination);
  next();
});
app.use((request,response,next)=>{
  if(request.path==='/data/library.json') response.setHeader('X-Robots-Tag','noindex, nofollow');
  if(['/wave','/resume','/Zayne_Dockery_Resume.pdf'].includes(request.path)) response.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
  if(request.path.startsWith('/images/optimized/')) response.setHeader('Cache-Control','public, max-age=31536000, immutable');
  if(request.path.startsWith('/videos/')) response.setHeader('Cache-Control','public, max-age=86400, stale-while-revalidate=604800');
  next();
});
app.use(express.static('dist/client',{cacheControl:false,redirect:false}));
app.use((request,response,next)=>{
  if(request.method!=='GET' && request.method!=='HEAD') return next();
  const file=pages.get(request.path.replace(/\/$/,'') || '/');
  if(!file) return next();
  response.sendFile(file,{root:clientRoot},error=>{if(error) next(error);});
});
app.use(handler);
app.use((_request,response)=>response.status(404).sendFile('404.html',{root:clientRoot}));
const port=Number(process.env.PORT ?? 4321);
app.listen(port,process.env.HOST ?? '127.0.0.1',()=>console.log(`Production preview at http://localhost:${port}`));
