from bs4 import BeautifulSoup
from review_shows import review, details, LEEDS
import unittest


def card(i, **extra):
    row=dict(city='Manchester',venue='Creatures Comedy',date='2027-01-02',
             tickets=f'https://www.skiddle.com/e/{43342411+i}',comedian=f'Show {i}',
             image='https://example.com/shared.jpg',price='£1',time='7pm')
    return dict(row,**extra)


def inspect_page(body):
    return details(card(0)['tickets'],BeautifulSoup(body,'html.parser'))


class Checks(unittest.TestCase):
    def test_revisit(self):
        page=inspect_page('<h1>Valeria Vulpe</h1>Friday 22nd January 2027 6:45pm til 7:45pm Minimum Age 18+ previously scheduled 23rd January 2027<img alt="Valeria Vulpe" src="https://skiddle.imgix.net/show.jpg">')
        self.assertEqual(page['date'],'2027-01-22')
        self.assertEqual(page['image'],'https://skiddle.imgix.net/show.jpg')
        calls=[]
        def lookup(url):
            calls.append(url)
            return page
        rows=review([card(0),card(0,date='2027-01-23')],lookup,'2026-12-29')
        self.assertEqual(len(calls),1)
        self.assertTrue(all(r['date']=='2027-01-22' and r['price']=='£1' for r in rows))

    def test_series(self):
        page=inspect_page('<title>Manchester Fri 08 January 2027</title><h1>Weekly show</h1>Friday 13th March 2026 - Friday 25th June 2027 Minimum Age')
        self.assertNotIn('date',page)
        rows=[card(0),card(0,date='2027-01-09')]
        self.assertEqual(review(rows,lambda url:page,'2026-12-29'),rows)

    def test_navigation(self):
        rows=[card(i,comedian=t) for i,t in enumerate(['Active Filters','More from this event organiser','F Share','Venue information','Description','Share My Night'])]
        self.assertEqual(review(rows),rows[-1:])

    def test_posters(self):
        url='https://www.bathcomedy.com/whats-on/spencer-jones-dogs'
        page=details(url,BeautifulSoup('<h1>Spencer Jones</h1><img src="/icons/logo.png"><img src="/images/acts/2026/spencer.jpg">','html.parser'))
        self.assertTrue(page['image'].endswith('spencer.jpg'))
        rows=review([card(i) for i in range(10)],lambda u:{'date':'2027-01-02'},'2026-12-29')
        self.assertTrue(all(r['image'].startswith('/images/venues/creatures') for r in rows))
        self.assertEqual(review([card(0,city='Leeds',venue='The Glee Club Leeds',image='')])[0]['image'],LEEDS)

    def test_unrelated_event(self):
        s='<h1>Show</h1><script type="application/ld+json">{"@type":"Event","startDate":"2027-03-12","url":"https://www.skiddle.com/e/1234567","image":"https://example.org/wrong.jpg"}</script>'
        self.assertEqual(inspect_page(s),{})


if __name__=='__main__':
    unittest.main()
