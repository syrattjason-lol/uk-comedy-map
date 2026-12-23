"""Review public performer booking links. Run from the repository root with
python scraper/discover_booking_routes.py > booking-review.csv
Optionally pass a JSON file mapping act/night names to official public websites.
Requirements: requests, beautifulsoup4. No messages, form submissions or writes to listings.
"""
import csv, json, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin, urlparse, urldefrag
from datetime import date
import requests
from bs4 import BeautifulSoup

SEEDS = {
 '2nd Row Comedy':'https://www.2ndrowcomedy.com/',
 'Angel Raw':'https://www.angelcomedy.co.uk/about/faq/',
 'Comedy Cabin':'https://www.comedycabin.club/',
 'Queer Comedy Club':'https://queercomedyclub.co.uk/about-us/faq/',
 'Comedy In Your Eye':'https://www.comedyinyoureye.com/apply',
 'Downstairs at the Kings Head':'https://www.downstairsatthekingshead.com/ContactUs.aspx',
 'Comedy Bandits':'https://linktr.ee/comedybandits',
 'Crack Comedy':'https://www.crackcomedy.com/',
 'Soho Comedy Factory':'https://www.sohocomedyfactory.com/',
}
PAGE = re.compile(r'perform|apply|open[ -]?mic|spot|new[ -]?act|faq|submissions|comedian booking|book.a.set',re.I)
FORM = re.compile(r'confirmed\.show/surveys/|forms\.gle/|docs\.google\.com/forms/|typeform\.com/|jotform\.com/|makeplans\.com/services',re.I)
CONTEXT = re.compile(r'request spots?|perform at|to perform|apply for|performer submissions?|new act|act booking|booking form|spot requests?|comedy spot|open mic|book a spot|fresh|mix bill',re.I)
EMAIL = re.compile(r'[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}')
NEGATIVE = re.compile(r'private hire|refund|accessibility|press enquir|buy tickets|group booking|mailing list|newsletter', re.I)

def extract(html,url):
    soup=BeautifulSoup(html,'html.parser')
    title=soup.title.get_text(' ',strip=True) if soup.title else ''
    for tag in soup.select('script,style,noscript'): tag.decompose()
    for tag in soup.select('a[href],iframe[src],form[action]'):
        href=urldefrag(urljoin(url,tag.get('href') or tag.get('src') or tag.get('action') or ''))[0]
        label=' '.join(tag.stripped_strings) or tag.get('title','')
        if urlparse(href).scheme not in ('http','https'): continue
        if FORM.search(href) and not NEGATIVE.search(label):
            if CONTEXT.search(label+' '+title) or 'confirmed.show/surveys/' in href:
                yield 'form',href,label or title
        elif PAGE.search(label+' '+urlparse(href).path) and urlparse(href).hostname==urlparse(url).hostname:
            yield 'page',href,label
    for tag in soup.select('p,li,td,dd,div,a[href^="mailto:"]'):
        if tag.name in ('div','li','td') and tag.find(['p','li','div','td']):continue
        line=' '.join((tag.parent if tag.name=='a' else tag).stripped_strings)
        if len(line)>750 or not CONTEXT.search(line) or NEGATIVE.search(line): continue
        for email in EMAIL.findall(line+' '+str(tag.get('href',''))):
            yield 'email','mailto:'+email,line[:220]
        if re.search('ring|call|phone',line,re.I):
            for phone in re.findall(r'\b0(?:[ ()-]*\d){10}\b',line):
                yield 'phone','tel:'+re.sub(r'\D','',phone),line[:220]

def review(item):
    name,seed=item
    if not seed:return [(name,'needs website','','','No official website in seed list')]
    queue=[seed]; seen=set(); results={}
    while queue and len(seen)<5:
        page=queue.pop(0)
        if page in seen:continue
        seen.add(page)
        try:
            response=requests.get(page,timeout=9,headers={'User-Agent':'UKComedyMap performer directory review (+https://ukcomedymap.co.uk/)'})
            response.raise_for_status()
            if 'html' not in response.headers.get('Content-Type',''):continue
            for kind,target,label in extract(response.content,response.url):
                if kind=='page' and target not in seen:
                    if target not in queue:queue.append(target)
                if kind!='page' or target not in seen:
                    results.setdefault((kind,target),(name,kind,target,response.url,label))
        except requests.RequestException as exc:
            results['error',page]=(name,'check manually','',page,type(exc).__name__)
    return list(results.values()) or [(name,'check manually','',seed,'No clear performer route')]
if __name__=='__main__':
    page=Path('digital-comedy-agent/tools/index.html').read_text(encoding='utf-8')
    rows=json.loads(re.search(r'const directory=(.*);',page)[1])
    seeds={}
    for x in rows:
        site=x.get('routeSource') or x['booking']
        if not site.startswith('https://') or re.search(r'(facebook|instagram)\.com',site): site=''
        seeds.setdefault(x['name'],site)
    seeds.update(SEEDS)
    if len(sys.argv)>1:seeds.update(json.loads(Path(sys.argv[1]).read_text()))
    writer=csv.writer(sys.stdout)
    writer.writerow(['night','candidate type','destination','source','context','review date'])
    with ThreadPoolExecutor(max_workers=4) as pool:
        for group in pool.map(review,seeds.items()):
            for row in group:
                writer.writerow([("'" if str(v).lstrip().startswith(('=','+','-','@')) else '')+str(v) for v in row]+[date.today().isoformat()])
