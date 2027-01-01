import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {guides} from '../content/guides.mjs';
const root=new URL('../public/',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),domain='https://hurghada-passion.vercel.app';
test('sixteen bilingual original guides are crawlable, linked and correctly identified as previews',()=>{
 assert.equal(guides.length,8);const titles=new Set(),slugs=new Set(),sitemap=read('sitemap.xml');
 const tourIds=new Set([...read('catalogue.js').matchAll(/id:'([^']+)'/g)].map(m=>m[1]));
 for(const g of guides)for(const lang of ['fr','en']){
  const d=g[lang],other=g[lang==='fr'?'en':'fr'],path='guides/'+d.slug+'.html',html=read(path);
  assert.ok(d.sections.length>=5);assert.ok(d.faq.length>=3);
  assert.ok(d.scene.title&&d.scene.body.length>140);assert.ok(d.gear.length>=2);assert.ok(d.action.title&&d.action.text);
  assert.match(d.sections.map(x=>x[1]).join(' '),/Mina|Florian/);
  assert.match(d.sections.map(x=>x[1]).join(' '),/on (?:vous|coordonne|s’occupe)|nous|we (?:help|coordinate|prepare|explain|organise)|We (?:help|coordinate|prepare|explain|organise)/i);
  assert.match(html,/id="scene"/);assert.match(html,/Exemple de séjour imaginé pour vous|Example holiday scenario imagined for you/);
  assert.match(html,/id="gear"/);assert.ok(html.includes('href="#scene"'));assert.ok(html.includes('href="#gear"'));
  for(const [key] of d.gear)assert.ok(html.includes('data-gear-key="'+key+'"'));
  assert.ok(d.sections.flatMap(([h,b])=>[h,...(Array.isArray(b)?b:[b])]).join(' ').split(/\s+/).length>210);
  assert.ok(!titles.has(d.title));titles.add(d.title);assert.ok(!slugs.has(d.slug));slugs.add(d.slug);
  assert.match(html,new RegExp('<html lang="'+lang+'">'));assert.ok(html.includes('href="'+domain+'/'+path+'"'));
  assert.ok(html.includes('hreflang="fr" href="'+domain+'/guides/'+g.fr.slug+'.html"'));
  assert.ok(html.includes('hreflang="en" href="'+domain+'/guides/'+g.en.slug+'.html"'));
  assert.ok(html.includes('href="/guides/'+other.slug+'.html"'));
  assert.match(html,/application\/ld\+json/);assert.match(html,/"@type":"Article"/);assert.match(html,/"@type":"BreadcrumbList"/);
  assert.match(html,/Illustration IA|AI-generated illustration|illustration générée par IA/);
  assert.match(html,/réservations ne sont pas ouvertes|bookings are not open/i);
  assert.match(html,/href="\/trip.html\?/);
  assert.match(html,/class="guide-promise"/);
  assert.doesNotMatch(html,/<form\b|href="https?:\/\/(?:amzn\.to|[^"/]*amazon\.)/i);
  assert.ok(sitemap.includes(domain+'/'+path));assert.ok(read('guides/'+(lang==='fr'?'index.html':'en.html')).includes('href="/'+path+'"'));
  for(const id of g.tours){assert.ok(tourIds.has(id));assert.ok(html.includes('?tour='+id+'#experiences'))}
  for(const [,link] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g))assert.ok(existsSync(new URL(link==='/'?'index.html':link.slice(1),root)),path+' missing '+link);
 }
 assert.equal(titles.size,16);assert.equal(slugs.size,16);
 assert.equal((sitemap.match(/<loc>/g)||[]).length,20);
 assert.doesNotMatch(sitemap,/desk|field|proposal|marketing|commercial|preview|trip.html/);
});
test('all guide pages retain brand, valid internal paths and unique sitemap inclusion',()=>{
 const list=readdirSync(new URL('guides/',root)).filter(p=>p.endsWith('.html'));assert.equal(list.length,18);
 const sitemap=read('sitemap.xml');
 for(const name of list){const h=read('guides/'+name);assert.match(h,/href="\/brand-tokens.css"/);assert.match(h,/src="\/assets\/brand\/icon-192.png"/);
  for(const [,p] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g))assert.ok(existsSync(new URL(p==='/'?'index.html':p.slice(1),root)),name+' missing '+p);
  assert.equal(sitemap.split(domain+'/guides/'+name).length-1,1);
 }
});
