"""Run after the batches are combined, before final date-based deduplication."""
from functools import lru_cache
from collections import Counter, defaultdict
from datetime import datetime
import json
import re
import time
from urllib.parse import urljoin, urlsplit
from zoneinfo import ZoneInfo

from listing_quality import check, clean, key, image_key, performance_id
from scraper import main_scraper_daily as crawler

NAV = {'button','active filters','dates and tickets','description','just added',
       'explore comedy','venue information','f share','share','buy tickets',
       'get tickets','book now','show more','load more','more information',
       'view all events','event details','more from this event organiser'}
LEEDS = 'https://www.beyondthejoke.co.uk/sites/default/files/the_glee_leeds_opens_this_month.jpg'
DATE = r'\b\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]{3,9},?\s+20\d\d\b'


def fallback(row):
    if key(row.get('city')) == 'leeds' and 'glee club' in key(row.get('venue')):
        return LEEDS
    return crawler.venue_site_fallback(dict(row, title=row.get('comedian','')))


@lru_cache(maxsize=1)
def source_hosts():
    return {urlsplit(v['website']).netloc.lower().removeprefix('www.')
            for v in crawler.load_venues('scraper/venues.xlsx')}


def fetch(url):
    # Only defined ticket providers and venue domains. No arbitrary feed requests.
    u = urlsplit(url)
    host=u.netloc.lower().removeprefix('www.')
    if u.scheme not in ('http','https') or u.username or not u.path.strip('/'):
        return None
    if host not in (
            'skiddle.com', 'wegottickets.com', 'bathcomedy.com', 'glee.co.uk') and host not in source_hosts():
        return None
    if '/performer/' in u.path:
        return None
    return crawler.get_soup(url, timeout=6)


def poster(raw, url):
    if isinstance(raw,list):
        raw = next(iter(raw),None)
    if isinstance(raw,dict):
        raw = raw.get('url') or raw.get('contentUrl')
    if not isinstance(raw,str) or not raw.strip():
        return ''
    value = urljoin(url,raw.strip())
    return value if image_key(value) and not re.search('favicon|banner_top|/icons/',value,re.I) else ''


def details(url, soup):
    """Use only the matching event, never a recommendation or performer profile."""
    if soup is None or '/performer/' in urlsplit(url).path:
        return {}
    pid = performance_id(url)
    heading = soup.find('h1')
    canonical = soup.select_one('link[rel="canonical"][href]')
    if canonical and not pid and urljoin(url,canonical['href']).split('?')[0].rstrip('/') != url.split('?')[0].rstrip('/'):
        return {}
    if pid and canonical and performance_id(urljoin(url,canonical['href'])) != pid:
        return {}
    if not heading and not soup.select_one('script[type="application/ld+json"]'):
        return {}
    out = {}
    dates = set()
    structured_count = 0
    images = set()
    for script in soup.select('script[type="application/ld+json"]'):
        try:
            data=json.loads(script.string or '')
        except (ValueError,TypeError):
            continue
        nodes=data if isinstance(data,list) else [data]
        for node in nodes:
            if not isinstance(node,dict):
                continue
            graph=node.get('@graph')
            for obj in [node]+(graph if isinstance(graph,list) else []):
                if not isinstance(obj,dict) or 'event' not in str(obj.get('@type')).lower():
                    continue
                target=urljoin(url,str(obj.get('url') or obj.get('@id') or ''))
                if pid and performance_id(target)!=pid:
                    continue
                if not pid and target.split('#')[0].rstrip('/')!=url.rstrip('/'):
                    continue
                if not obj.get('url') and not obj.get('@id') and (not heading or
                        not key(obj.get('name')) or key(obj['name']) not in key(heading.get_text(' ',strip=True))):
                    continue
                start=clean(obj.get('startDate'))
                end=clean(obj.get('endDate'))
                if not start or (end and end[:10]!=start[:10] and 'T' not in start):
                    continue
                parsed=crawler.parse_iso_datetime_local(start)
                day=parsed[0] if parsed else crawler.normalise_date(start)
                if day:
                    structured_count += 1
                    dates.add(day)
                    img=poster(obj.get('image'),url)
                    if img:
                        images.add(img)
    if heading:
        header=clean(' '.join(heading.find_all_next(string=True,limit=32)))
        header=re.split(r'Minimum Age|Buy Tickets|Nearby Accommodation|previously scheduled|Rescheduled event|You may also like',header,flags=re.I)[0][:500]
        if pid:
            days={crawler.normalise_date(x) for x in re.findall(DATE,header,re.I)}-{''}
            span=re.search(r'\d{1,2}(?:st|nd|rd|th)?(?:\s+[A-Za-z]+)?\s*[-–]\s*(?:[A-Za-z]+\s+)?\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+\s+20\d\d',header,re.I)
            if len(days)==1 and not span:
                dates.update(days)
            if len(days)>1 or span:
                out['range']=True
            if pid[0]=='skiddle.com' and (not dates or out.get('range')):
                # A recurring page can name one specific occurrence in its title.
                name=soup.title.get_text(' ',strip=True) if soup.title else ''
                hit=re.search(r'\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2} \w+ 20\d\d)\b',name)
                if hit and crawler.normalise_date(hit[1]):
                    out['occurrence']=crawler.normalise_date(hit[1])
            if pid[0]=='skiddle.com' and (dates or out.get('occurrence')):
                out['heading']=heading.get_text(' ',strip=True)
                out['time']=crawler.extract_performance_time(header)
                img=soup.select_one('meta[property="og:image"][content]')
                matched=next((pic for pic in soup.select('img[alt][src]') if
                              key(pic['alt'])==key(out['heading']) and 'skiddle.imgix.net/' in pic['src']),None)
                if matched:
                    out['image']=poster(matched['src'],url)
                elif img and 'skiddle.imgix.net/' in img['content']:
                    out['image']=poster(img['content'],url)
        if urlsplit(url).hostname in ('bathcomedy.com','www.bathcomedy.com') and '/whats-on/' in url:
            pics={poster(i['src'],url) for i in soup.select('img[src*="/images/acts/"]')}
            if len(pics)==1:
                out['image']=pics.pop()
    if not pid and heading:
        out['page_title']=key(heading.get_text(' ',strip=True))
    if len(dates)==1 and not out.get('range') and structured_count<=1:
        out['date']=dates.pop()
    elif len(dates)>1:
        out['multiple']=True
        out['days']=dates
    if not pid and structured_count==1 and len(dates)<=1 and not images:
        og=soup.select_one('meta[property="og:image"][content]')
        if og and heading and key(heading.get_text()) and canonical:
            out.setdefault('image',poster(og['content'],url))
    if len(images)==1:
        out['image']=images.pop()
    return out


def review(records, lookup=None, today=None):
    today=today or datetime.now(ZoneInfo('Europe/London')).date().isoformat()
    counts=Counter()
    rows=[]
    for row in records:
        if key(row['comedian']) in NAV:
            counts['navigation rejected']+=1
            continue
        rows.append(row.copy())
    flags={a['index']:a['reasons'] for a in check(rows)}
    groups=defaultdict(list)
    seen_dates=defaultdict(set)
    for i,row in enumerate(rows):
        url=clean(row.get('tickets'))
        pid=performance_id(url)
        if pid:
            seen_dates[pid].add(row['date'])
        if pid and key(row['comedian']) in {'almost gone','sold out','limited availability'}:
            flags.setdefault(i,[]).append('ticket status')
        if i in flags:
            groups[pid or url].append(i)
    # Compare independently scraped records on other sites. Shared series URLs
    # require matching structured evidence before applying any date correction.
    sources=defaultdict(set)
    for i,row in enumerate(rows):
        url=clean(row.get('tickets'))
        if not performance_id(url) and url.startswith(('http://','https://')):
            k=(url,key(row['city']),key(row['comedian']))
            seen_dates[k].add(row['date'])
            sources[k].add(row.get('source_type'))
    for i,row in enumerate(rows):
        url=clean(row.get('tickets'))
        k=(url,key(row['city']),key(row['comedian']))
        if len(sources.get(k,()))>1 and len(seen_dates[k])>1:
            flags.setdefault(i,[]).append('conflicting dates across sources')
            groups[url].append(i)
    deadline=time.monotonic()+360
    reviewed={}
    for token,ids in groups.items():
        urls=sorted({clean(rows[i].get('tickets')) for i in ids},key=len,reverse=True)
        if not urls[0] or time.monotonic()>=deadline:
            continue
        try:
            url=urls[0]
            reviewed[token]=lookup(url) if lookup else details(url,fetch(url))
        except Exception as exc:
            counts['detail errors']+=1
            print('Review unavailable:',type(exc).__name__)
    result=[]
    for i,row in enumerate(rows):
        url=clean(row.get('tickets'))
        pid=performance_id(url)
        detail=reviewed.get(pid or url,{})
        if not pid and detail.get('page_title') and detail['page_title']!=key(row['comedian']):
            # A ticket URL shared by multiple performances cannot prove this date.
            detail={k:v for k,v in detail.items() if k!='date'}
        reasons=' '.join(flags.get(i,[]))
        batch='share date, price and artwork' in reasons or 'share one venue and start time' in reasons
        conflict='conflicting dates' in reasons
        if 'ticket status' in reasons:
            if not detail.get('heading') or key(detail['heading']) in NAV:
                counts['navigation rejected']+=1
                continue
            row['comedian']=detail['heading']
        if batch and detail.get('heading') and (detail.get('date') or (detail.get('occurrence') and len(seen_dates[pid])==1)):
            row['comedian']=detail['heading']
            if detail.get('time'):
                row['time']=detail['time']
        if batch or conflict:
            day=detail.get('date')
            if batch and pid and len(seen_dates[pid])==1 and not detail.get('multiple'):
                day=day or detail.get('occurrence')
            if day:
                if day<today:
                    counts['past performance']+=1
                    continue
                if day!=row['date']:
                    row['date']=day
                    counts['dates corrected']+=1
            elif 'share date, price and artwork' in reasons and pid and not detail.get('multiple'):
                # Never publish a mass-assigned date after the event lookup failed.
                counts['unresolved batch dates held']+=1
                print('Held pending a confirmed date:',repr(url))
                continue
            elif conflict:
                counts['ambiguous dates preserved']+=1
        if batch or 'poster filename' in reasons or (conflict and detail.get('image')):
            img=detail.get('image')
            if not img:
                img=fallback(row)
                counts['artwork fallbacks']+=1
            else:
                counts['event posters']+=1
            row['image']=img
        elif ('/performer/' in url and 'glee club' in key(row['venue']) and
              key(row['city'])=='leeds' and 'night comedy' in key(row['comedian'])):
            row['image']=fallback(row)
        elif not row.get('image') or 'default-comedy' in row['image']:
            row['image']=fallback(row)
        result.append(row)
    print('Pre-publication review:',dict(counts))
    return result
