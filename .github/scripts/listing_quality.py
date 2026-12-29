"""Read-only quality checks. No requests to scraped URLs or changes to listings."""
from collections import defaultdict, Counter
from pathlib import Path
from urllib.parse import urlsplit, unquote
from datetime import date
import argparse, json, re, os, html


def clean(value):
    return ' '.join(str(value or '').split())


def key(value):
    return ' '.join(re.findall(r'\w+', clean(value).casefold().replace('_',' ')))


def identity(url):
    # Preserve provider IDs in the query and avoid conflating different ticket pages.
    return clean(url).split('#')[0].rstrip('/')


def image_key(url):
    if not re.match('https?://', url, re.I):
        return ''
    try:
        u = urlsplit(url)
        path = unquote(u.path)
        if not path or re.search(r'default|placeholder|logo|/images/(venues|cities)/',path,re.I):
            return ''
        return (u.hostname or '') + path
    except ValueError:
        return ''


def performance_id(url):
    # Only single-performance IDs. Never treat a generic venue or series URL as unique.
    m = re.match(r'https?://(?:www\.)?(skiddle\.com/(?:e/|whats-on/.+/)|wegottickets\.com/event/)(\d{5,})/?(?:[?#]|$)',url,re.I)
    if m:
        return (m[1].split('/')[0].lower(),m[2])


def check(rows, evidence=()):
    reasons = defaultdict(set)
    groups, art, slots = (defaultdict(list) for _ in range(3))
    dates = defaultdict(set)
    for row in evidence:
        pid = performance_id(clean(row.get('tickets')))
        if pid and row.get('date'):
            dates[pid].add(clean(row['date']))
    for i,r in enumerate(rows):
        city, venue, title, day, price, url, image = [clean(r.get(k)) for k in
            ('city','venue','comedian','date','price','tickets','image')]
        try:
            date.fromisoformat(day)
        except ValueError:
            reasons[i].add('Missing or invalid performance date')
        if not re.match(r'(?:https?://[^/\s]+|mailto:[^@]+@|tel:[+\d])',url,re.I):
            reasons[i].add('Missing or invalid booking link')
        if re.search(r'paypal|cashback|pay in 3|delivery fee|gift voucher|per month',price,re.I):
            reasons[i].add('Price looks like promotional or delivery text')
        if len(set(re.findall(r'https?://[^\s]+', title))) >= 2 or len(set(re.findall(
                r'\b\d{1,2}(?:st|nd|rd|th)? (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*',title,re.I)))>=2:
            reasons[i].add('Possible combined listings in title')
        img = image_key(image)
        if key(title) in {'active filters','button','venue information','share','description','just added','explore comedy','dates and tickets','f share'}:
            reasons[i].add('Possible navigation text instead of a show title')
        if img and title:
            art[img].append(i)
            if day and price and url:
                groups[key(city),key(venue),day,price.casefold(),img].append(i)
        if venue and city and day and r.get('time') and url:
            slots[key(city),key(venue),day,key(r['time'])].append(i)
        pid = performance_id(url)
        if pid:
            dates[pid].add(day)
    def distinct(ids):
        return min(len({key(rows[i].get('comedian')) for i in ids}),
                   len({identity(rows[i].get('tickets')) for i in ids}))
    for ids in groups.values():
        n = distinct(ids)
        if n >= 10:
            for i in ids:
                reasons[i].add(f'{n} different shows share date, price and artwork at this venue')
    for ids in slots.values():
        if distinct(ids) >= 5:
            for i in ids:
                reasons[i].add('Five or more shows share one venue and start time')
    # Require the image filename to match a different advertised act or show.
    for img, ids in art.items():
        if distinct(ids)<3:
            continue
        words = set(key(img.split('/')[-1].split('.')[0]).split())
        words -= set('comedy club show live stand up tour night tickets theatre with the and for from friday saturday sunday monday tuesday wednesday thursday'.split())
        words = {w for w in words if len(w)>2 and not w.isdigit()}
        def matches(i):
            r=rows[i]
            return (words & set(key(r['comedian']).split())) - set(key(str(r['venue'])+' '+str(r['city'])).split())
        if any(len(matches(i))>=2 for i in ids):
            for i in ids:
                if not matches(i):
                    reasons[i].add('Shared poster filename matches another show')
    for i,r in enumerate(rows):
        pid=performance_id(clean(r.get('tickets')))
        if pid and len(dates[pid])>1:
            reasons[i].add('Performance ID has conflicting dates: '+', '.join(sorted(dates[pid])))
    return [{'index':i,'venue':clean(rows[i].get('venue')), 'city':clean(rows[i].get('city')),
             'title':clean(rows[i].get('comedian')), 'date':clean(rows[i].get('date')),
             'time':clean(rows[i].get('time')), 'price':clean(rows[i].get('price')),
             'tickets':clean(rows[i].get('tickets')), 'reasons':sorted(reasons[i])}
            for i in sorted(reasons)]


def cell(value):
    return re.sub(r'([\\|*_`\[\]@#])',r'\\\1',html.escape(clean(value)[:250])) or '—'


def main():
    p=argparse.ArgumentParser()
    p.add_argument('mode',choices=('alerts','quality'))
    p.add_argument('--feed',default='data/shows.json')
    args=p.parse_args()
    rows=json.loads(Path(args.feed).read_text())
    if not isinstance(rows,list) or not rows:
        raise ValueError('Missing or empty show feed')
    shards=Path('audit-shards')
    files=list(shards.glob('shows-*.json'))
    results=list(shards.glob('venue-results-*.json'))
    raw=[x for f in files for x in json.loads(f.read_text())]
    venues=[x for f in results for x in json.loads(f.read_text())]
    alerts=check(rows,raw)
    stats={'Listings scanned':len(rows),'Suspicious listings':len(alerts),
           'Venues flagged':len({(x['venue'],x['city']) for x in alerts}),
           'No price supplied':sum(not clean(r.get('price')) for r in rows),
           'No image supplied':sum(not clean(r.get('image')) for r in rows),
           'No time supplied':sum(not clean(r.get('time')) for r in rows)}
    errors=[x for x in venues if x.get('status')=='error']
    if results:
        stats.update({'Venue results files':len(results),'Venue rows checked':len(venues),
                      'Venue errors':len(errors),'Successful zero results':sum(x.get('status')=='ok' and x.get('events')==0 for x in venues)})
    if files:
        stats['Pre-merge batches']=len(files)
        stats['Pre-merge listings']=len(raw)
    md=['# '+('Suspicious listings' if args.mode=='alerts' else 'Daily listing quality'),
        'Feed commit: '+os.getenv('FEED_SHA','local'),'', 'Review flags only. No listings changed. No live source verification.','']
    if os.getenv('UPSTREAM'):
        md.append('Scraper conclusion: '+os.environ['UPSTREAM']+'. If unsuccessful, the feed may be stale.')
    if len(files)!=16 or len(results)!=16:
        md.append('Incomplete or unavailable batch evidence. Feed checks still ran.')
    md.extend(['','| Metric | Count |','| --- | ---: |']+[f'| {k} | {v} |' for k,v in stats.items()])
    counts=Counter(reason for a in alerts for reason in a['reasons'])
    md+=['','## Flags']+[f'- {cell(k)} ({v})' for k,v in counts.most_common()]
    if not alerts:
        md.append('No matching patterns.')
    if args.mode=='quality':
        md+=['','## By source','','| Source | Listings | Flagged | Missing price | Missing image |','|---|---:|---:|---:|---:|']
        flagged={id(rows[a['index']]) for a in alerts}
        for src in sorted({clean(r.get('source_type')) for r in rows}):
            rr=[r for r in rows if clean(r.get('source_type'))==src]
            md.append(f"| {cell(src)} | {len(rr)} | {sum(id(r) in flagged for r in rr)} | {sum(not r.get('price') for r in rr)} | {sum(not r.get('image') for r in rr)} |")
        md+=['','## Scrape errors']+[f"- {cell(e.get('title'))}, {cell(e.get('city'))}" for e in errors[:100]]
        md+=['','Source verification, corrected dates and withheld counts are not recorded by the scraper.']
    else:
        md+=['','## Review queue','','| Venue | Show | Date and time | Price | Reason | Tickets |','|---|---|---|---|---|---|']
        for a in alerts[:150]:
            url=a['tickets']
            link='[Open](<'+url+'>)' if re.fullmatch(r'https?://[a-zA-Z0-9./?&_%=+~:-]+',url) else 'See JSON'
            md.append('| '+' | '.join([cell(a['venue']+', '+a['city']),cell(a['title']),cell(a['date']+' '+a['time']),cell(a['price']),cell(' / '.join(a['reasons'])),link])+' |')
        if len(alerts)>150:
            md.append('Showing 150 results. See the JSON artifact for the complete list.')
    report='\n'.join(md)+'\n'
    Path('report.md').write_text(report)
    Path('report.json').write_text(json.dumps(dict(stats=stats,alerts=alerts,errors=errors),indent=2,ensure_ascii=False))
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:
            f.write(report)
    print('UKCM_STATS '+json.dumps(stats))
    if args.mode=='alerts':
        for a in alerts:
            print('UKCM_ALERT '+json.dumps(a,ensure_ascii=True))


if __name__=='__main__':
    main()
