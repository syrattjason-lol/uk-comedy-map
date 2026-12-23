"""From the repo root run python scraper/confirmed_surveys.py after installing
playwright and its chromium browser. Only read publicly displayed listings from
reviewed forms; never fill forms or sign in. Review changes before publishing.
"""
import asyncio, json, os, re
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright

# Survey slug -> expected heading fragment. Preserve case in the URL.
sources={
'hot-comedy-club-y35x':'Hot Comedy Club',
'matesratescomedy-qc48':'Mates Rates Comedy',
'2ndrowcomedy-xagm':'Cornershop',
'the-queer-comedy-club-egApZny328vv3npxpv7LiWdTRXkV6A7U22kWK6tbCtxm':'Queer Comedy Club',
'974215-btge':'Underground Comedy',
'2ndrowcomedy-trvc':'Birdcage'
}
DAY=re.compile(r'^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), [A-Z][a-z]{2} \d{1,2} \d{4}$',re.M)
TIME=re.compile(r'^(\d{1,2}:\d\d(?: [AP]M)?)\nSelect all\n',re.M)
def parse(text):
    results={}
    text=text.split('To apply for spots, please first sign in')[0]
    days=list(DAY.finditer(text))
    for i,day in enumerate(days):
        date=datetime.strptime(day[0],'%a, %b %d %Y').date().isoformat()
        group=text[day.end():days[i+1].start() if i+1<len(days) else None]
        times=list(TIME.finditer(group))
        for j,t in enumerate(times):
            time=datetime.strptime(t[1],'%I:%M %p' if ' ' in t[1] else '%H:%M').strftime('%H:%M')
            body=group[t.end():times[j+1].start() if j+1<len(times) else None]
            header=body.split('\nRole\n')[0].splitlines()
            slots=[]
            for m in re.finditer(r'^Role\nSpot\n(?:fee\n)?([^\n]+)\n(\d+) mins?$',body,re.M):
                role=re.sub(r' \(\d+ spots? available\)','',m[1])
                if len(role)<80:slots.append([role,int(m[2])])
            if slots and 2<=len(header)<=4:
                key=(date,time,header[0],header[1])
                results[key]=dict(date=date,time=time,show=header[0],venue=header[1],city=header[2] if len(header)>2 else '',slots=slots)
    return results

async def scrape(browser,slug):
    page=await browser.new_page(locale='en-GB',timezone_id='Europe/London')
    try:
        await page.goto('https://confirmed.show/surveys/'+slug,wait_until='domcontentloaded',timeout=45000)
        await page.locator('h1').first.wait_for(timeout=30000)
        heading=await page.locator('h1').first.inner_text()
        if sources[slug].lower() not in heading.lower():raise ValueError('Heading changed: '+heading)
        await page.wait_for_timeout(1800)
        if 'spots offered through this survey have been already filled' in await page.locator('body').inner_text():
            return {'checked':datetime.now(ZoneInfo('Europe/London')).date().isoformat(),'events':[],'filled':True}
        labels=page.get_by_text(DAY)
        records={}
        count=await labels.count()
        for i in range(count):
            await labels.nth(i).scroll_into_view_if_needed(timeout=4000)
            await page.wait_for_timeout(430)
            records.update(parse(await page.locator('body').inner_text()))
        await page.wait_for_timeout(900)
        records.update(parse(await page.locator('body').inner_text()))
        if not records or len({k[0] for k in records})<count:
            raise ValueError('No complete public date list; review manually')
        return {'checked':datetime.now(ZoneInfo('Europe/London')).date().isoformat(),'events':[records[k] for k in sorted(records)]}
    finally:await page.close()

async def main():
    target=Path('digital-comedy-agent/tools/confirmed.js')
    prefix='window.confirmedDates='
    data=json.loads(target.read_text()[len(prefix):].strip().rstrip(';')) if target.exists() else {}
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        limit=asyncio.Semaphore(2)
        async def check(slug):
            async with limit:
                try:
                    data[slug]=await scrape(browser,slug)
                    print(slug,len(data[slug]['events']),flush=True)
                except Exception as e:print(slug,str(e)[:130],flush=True)
        await asyncio.gather(*(check(s) for s in sources))
        await browser.close()
    if not data:raise RuntimeError('No surveys loaded')
    target.write_text(prefix+json.dumps(data,sort_keys=True,indent=1,ensure_ascii=False).replace('<','\\u003c')+';\n',encoding='utf-8')
if __name__=='__main__':asyncio.run(main())
