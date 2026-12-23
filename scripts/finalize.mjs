import {readFile,writeFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dist=fileURLToPath(new URL('../dist/',import.meta.url));
// All ten pages live at the archive root. Keep every local URL folder-portable.
for (const file of await readdir(dist)) {
  if (!file.endsWith('.html')) continue;
  const html=await readFile(dist+file,'utf8');
  await writeFile(dist+file,html.replace(/(href|src)="\/(?!\/)/g,'$1="./'));
}
const url=process.env.PUBLIC_SITE_URL;
if(url && process.env.PUBLIC_PREVIEW!=='true') {
 const manifest=JSON.parse(await readFile(fileURLToPath(new URL('../template.json',import.meta.url)),'utf8'));
 const pages=manifest.pages.filter(p=>p.indexable).map(p=>p.path);
 await writeFile(dist+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+new URL(p,url).href.replaceAll('&','&amp;')+'</loc></url>').join('')+'</urlset>');
 await writeFile(dist+'robots.txt',`User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml',url).href}\n`);
}
