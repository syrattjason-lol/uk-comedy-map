// Update existing sitemap URLs only. Run from the repository root (Node 20+).
// Fingerprints are stored outside the published site. No dates are advanced for unchanged content.
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
process.env.TZ = 'Europe/London';
const stateFile = 'scraper/sitemap-content-state.json';
const sitemapFile = 'sitemap.xml';
const dateFormat = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
const day = d => dateFormat.format(new Date(d));
const today = day(new Date());
const git = (...args) => execFileSync('git',args,{encoding:'utf8',maxBuffer:100*1024*1024}).trim();
const read = f => fs.readFileSync(f,'utf8');
const hash = x => crypto.createHash('sha256').update(x).digest('hex');
const stable = x => Array.isArray(x) ? x.map(stable) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])) : x;
const digest = x => hash(JSON.stringify(stable(x)));
const list = raw => {const v=JSON.parse(raw);const rows=Array.isArray(v)?v:v.shows||v.events;if(!Array.isArray(rows))throw new Error('Invalid listing feed');return rows;};
const feeds = ['data/shows.json','data/recurring-open-mics.json','data/clubs.json'];
const loadFeed = f => fs.existsSync(f) ? list(read(f)) : [];
const current = Object.fromEntries(feeds.map(f=>[f,loadFeed(f)]));
if (!current[feeds[0]].length) throw new Error('Refusing to update sitemap with empty show feed');
const oldState = fs.existsSync(stateFile) ? JSON.parse(read(stateFile)) : {};
const nextState = {};
const latestCommit = f => git('log','-1','--format=%H','--',f);
const commitDate = sha => sha ? day(git('show','-s','--format=%cI',sha)) : '';
const prior = {}, feedDates = {};
if (!fs.existsSync(stateFile)) {
  for (const f of feeds) {
    const sha=latestCommit(f);
    feedDates[f]=commitDate(sha);
    if (!sha) { prior[f]=[]; continue; }
    try { prior[f]=list(git('show',sha+'^:'+f)); }
    catch { prior[f]=[]; }
  }
}
const js = Object.fromEntries(['shows','themed-shows','blog-shows'].map(n=>[n,read('js/'+n+'.js')]));
function prefix(source, marker) {
  const i=source.indexOf(marker);
  if(i<0) throw new Error('Listing filter boundary not found: '+marker);
  return source.slice(0,i);
}
const openMic = s => s.open_mic===true || s.open_mic==='true' || /^(open[ _-]?mic|new acts?)$/i.test(String(s.type||'').trim());
const future = s => /^\d{4}-\d{2}-\d{2}/.test(String(s.date||'')) && String(s.date).slice(0,10)>=today;
const fields = ['comedian','title','name','event','venue','city','location','state','region','date','start_date','datetime','start','time','start_time','schedule','frequency','booking_method','booking_url','location_note','tickets','ticket_url','url','link','website','price','cost','ticket_price','image','image_url','poster','thumbnail','type','category','featured','premium','popular','open_mic','recurring'];
const projection = s => Object.fromEntries(fields.filter(k=>s[k]!==undefined && s[k]!==null).map(k=>[k,s[k]]));
const rowsDigest = rows => rows.map(s=>JSON.stringify(stable(projection(s)))).sort();
const normal = x=>String(x??'').toLowerCase().replace(/&amp;/g,'&').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function selectors(url,html) {
  const result=[];
  if (/\/js\/shows\.js(?:["'?\s])/.test(html) && /id=["']shows["']/.test(html)) {
    const ctx={window:{location:{pathname:url.pathname.toLowerCase()}}};
    vm.runInNewContext(prefix(js.shows,'const PER_PAGE')+'\nglobalThis.locationMatches=matchesLocation;',ctx,{timeout:1000});
    result.push(data=>{
      const dated=data[feeds[0]].filter(s=>s.comedian&&s.venue&&future(s)&&ctx.locationMatches(s));
      const recurring=data[feeds[1]].filter(s=>s.recurring===true&&openMic(s)&&s.booking_url&&ctx.locationMatches(s));
      const premium=data[feeds[2]].filter(s=>s.premium===true&&ctx.locationMatches(s)).slice(0,4);
      return [...dated,...recurring,...premium];
    });
  }
  for(const match of html.matchAll(/<[^<>]+\bdata-themed-shows\b[^<>]*>/gi)) {
    const dataset={};
    for(const a of match[0].matchAll(/\bdata-([\w-]+)\s*=\s*["']([^"']*)["']/g)){
      dataset[a[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=a[2].replace(/&amp;/g,'&');
    }
    const root={dataset,querySelector:()=>null};
    const ctx={document:{querySelector:()=>root}};
    vm.runInNewContext(prefix(js['themed-shows'],'  function escapeHtml')+'\nglobalThis.listingMatches=matchesFilter;\n})();',ctx,{timeout:1000});
    const custom=dataset.feedUrl;
    if(custom && custom!='/data/shows.json') throw new Error('Unsupported custom themed feed: '+custom);
    result.push(data=>[...data[feeds[0]],...(/^open-?mic$/i.test(dataset.filterMode||'')?data[feeds[1]].filter(s=>s.recurring===true):[])].filter(s=>ctx.listingMatches(s)));
  }
  for(const match of html.matchAll(/\bdata-blog-shows\s*=\s*["']([^"']+)["']/g)) {
    const ctx={document:{querySelectorAll:()=>[{}]}};
    vm.runInNewContext(prefix(js['blog-shows'],'  function displayTicketPrice')+'\nglobalThis.listingMatches=matches;\n})();',ctx,{timeout:1000});
    const type=match[1];
    result.push(data=>{
      const seen=new Set();
      return data[feeds[0]].filter(s=>{
        const name=normal(s.comedian||s.title);
        if(!name||['nearby accommodation','description','dates and tickets','tickets','book now','contact us','more info','upcoming events','upcoming shows','website','find tickets'].includes(name)||!future(s)||!ctx.listingMatches(s,type)) return false;
        const key=[normal(s.city),normal(s.venue),String(s.date).slice(0,10),name].join('|');
        if(seen.has(key))return false;
        seen.add(key);return true;
      });
    });
  }
  return result;
}
function pageFile(url) {
  const rel=decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g,'');
  if(rel.split('/').includes('..'))throw new Error('Invalid sitemap path: '+url.pathname);
  return (rel ? [rel,rel+'.html',path.join(rel,'index.html')] : ['index.html']).find(f=>fs.existsSync(f)&&fs.statSync(f).isFile()&&f.endsWith('.html'));
}
let count=0,missing=0,changed=0;
const original=read(sitemapFile);
const updated=original.replace(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/g, block=>{
  const loc=block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if(!loc)return block;
  const url=new URL(loc.replace(/&amp;/g,'&'));
  if(url.hostname!=='ukcomedymap.co.uk')return block;
  const file=pageFile(url);
  if(!file){console.warn('No local HTML for '+loc+'; leaving unchanged');missing++;return block;}
  count++;
  const html=read(file);
  const filters=selectors(url,html);
  // Hash the page's own HTML and its relevant visible listing fields; ignore feed ordering.
  const pageHash=hash(html);
  const listingHash=digest(filters.map(fn=>rowsDigest(fn(current))));
  const previous=oldState[loc];
  nextState[loc]={pageHash,listingHash};
  const existing=block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]||'';
  let candidate=existing;
  if(previous){
    if(previous.pageHash!==pageHash || previous.listingHash!==listingHash) candidate=today;
  } else {
    // Bootstrap from real Git dates, not an unconditional site-wide date reset.
    candidate=[existing,commitDate(latestCommit(file))].sort().at(-1);
    if(filters.length && Object.keys(prior).length){
      const oldHash=digest(filters.map(fn=>rowsDigest(fn(prior))));
      if(oldHash!==listingHash) candidate=[candidate,...Object.values(feedDates)].sort().at(-1);
    }
  }
  if(!candidate||candidate===existing)return block;
  changed++;
  console.log(loc+' '+(existing||'(missing)')+' -> '+candidate);
  if(existing)return block.replace(/<lastmod>[^<]*<\/lastmod>/,'<lastmod>'+candidate+'</lastmod>');
  return block.replace(/(<loc>[^<]+<\/loc>)(\r?\n)([ \t]*)/,'$1$2$3<lastmod>'+candidate+'</lastmod>$2$3');
});
if(!count)throw new Error('No sitemap entries matched local HTML');
if(updated!==original)fs.writeFileSync(sitemapFile,updated);
const state=JSON.stringify(nextState,null,2)+'\n';
if(!fs.existsSync(stateFile)||read(stateFile)!==state)fs.writeFileSync(stateFile,state);
console.log('Sitemap: '+count+' checked, '+changed+' dates changed, '+missing+' unresolved. URLs preserved.');
