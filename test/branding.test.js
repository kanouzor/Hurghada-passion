import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
const root=new URL('../public/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
test('the validated identity is shared by every public and staff page',()=>{
 const pages=['index.html','en.html','desk.html','desk-en.html','field.html','commercial.html','marketing.html','preview.html','preview-en.html','proposal.html','trip.html','guides/index.html','guides/en.html','guides/snorkeling.html','guides/snorkelling-en.html','guides/une-semaine.html','guides/one-week-en.html'];
 for(const page of pages){
  const html=read(page);
  assert.match(html,/href="\/brand-tokens.css"/,page);
  assert.match(html,/src="\/assets\/brand\/icon-192.png"/,page);
  assert.doesNotMatch(html,/<span class="brandmark">✳<\/span>/,page);
  for(const [,path] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){
   const file=path==='/'?'index.html':path.slice(1);
   assert.ok(existsSync(new URL(file,root)),page+' missing '+file);
  }
 }
 for(const file of ['manifest.json','manifest-en.json','manifest-field.json','manifest-field-ar.json','manifest-trip.json','manifest-trip-en.json']){
  const data=JSON.parse(read(file));assert.equal(data.theme_color,'#15373A');
  assert.deepEqual(data.icons.map(x=>x.sizes),['192x192','512x512']);
  for(const x of data.icons){
    const b=readFileSync(new URL(x.src.slice(1),root));
    assert.equal(b.readUInt32BE(16),Number(x.sizes.split('x')[0]));assert.equal(b.readUInt32BE(20),Number(x.sizes.split('x')[1]));
  }
 }
 assert.match(read('brand-tokens.css'),/--hp-sand: #C89B5C/);
 for(const [,path] of read('brand-tokens.css').matchAll(/url\('\/(.*?)'\)/g))assert.ok(existsSync(new URL(path,root)),path);
 assert.match(read('field.css'),/var\(--hp-font-arabic\)/);
});
test('bilingual guide links and canonicals are consistent, with no affiliate or payment links',()=>{
 const pairs=[['index.html','en.html'],['snorkeling.html','snorkelling-en.html'],['une-semaine.html','one-week-en.html']];
 for(const [fr,en] of pairs){
  const f=read('guides/'+fr),e=read('guides/'+en);
  assert.match(f,/<html lang="fr">/);assert.match(e,/<html lang="en">/);
  assert.ok(f.includes('href="/guides/'+en+'"'));
  assert.ok(e.includes('href="/guides/'+fr+'"'));
  for(const [name,html] of [[fr,f],[en,e]]){
   assert.ok(html.includes('rel="canonical" href="https://hurghada-passion.vercel.app/guides/'+name+'"'));
   assert.doesNotMatch(html,/href="https?:\/\/(?:amzn\.to|[^"/]*amazon\.)/i);
   assert.doesNotMatch(html,/<form\b/i);
  }
 }
 const sitemap=read('sitemap.xml');
 assert.doesNotMatch(sitemap,/desk|field|proposal|marketing|commercial|preview/);
 for(const pair of pairs)for(const file of pair)assert.ok(sitemap.includes('/guides/'+file));
});
