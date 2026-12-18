import datetime as dt, importlib.util, pathlib, unittest
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('market_update',pathlib.Path(__file__).resolve().parents[1]/'scripts/update_market.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class TestMarket(unittest.TestCase):
 def test_coal(self):
  page='<p>Data for September 2026 Release Date: November 24, 2026</p><table><tr><td>Sept</td><td>458,150</td><td>23,920</td><td>2.59</td><td>49.62</td></tr></table>'
  r=m.parse_coal(page);self.assertEqual(r['date'],'2026-09-01');self.assertAlmostEqual(r['price']/r['hhv'],2.59,2);self.assertAlmostEqual(r['lhv']/r['hhv'],.95)
  with self.assertRaises(ValueError):m.parse_coal(page.replace('49.62','149.62'))
 def test_industrial(self):
  page='<p>Data for September 2026</p><table><tr><td>Industrial</td><td>90,704</td><td>89,748</td><td>1.1</td><td>8,633</td><td>7,989</td><td>8.1</td><td>9.52</td><td>8.90</td><td>7.0</td></tr></table>'
  self.assertEqual(m.parse_industrial(page)['price'],9.52)
  with self.assertRaises(ValueError):m.parse_industrial(page.replace('9.52','19.52'))
 def test_pellets(self):
  page='<p>Domestic sales of densified biomass fuel in September 2026 were 0.17 million tons and averaged $255.31 per ton.</p>'
  self.assertEqual(m.parse_pellets(page)['price'],255.31)
 def test_spot(self):
  html='<table><tr><td>2026 Dec- 7 to Dec-11</td><td>3.210</td><td>3.217</td><td>3.235</td><td>3.186</td><td>3.055</td></tr><tr><td>2026 Dec-14 to Dec-18</td><td>2.992</td><td>2.968</td><td></td><td></td><td></td></tr></table>'
  r=m.parse_daily_spot(html,dt.datetime(2026,12,17,tzinfo=dt.timezone.utc));self.assertEqual(r,{'price':2.968,'date':'2026-12-15'})
 def test_refresh(self):
  s=m.read('market.json');specs=m.read('market-series.json')
  with patch.object(m,'latest',side_effect=OSError('offline')):
   r=m.refresh(s,specs,dt.datetime(2026,12,17,tzinfo=dt.timezone.utc))
  self.assertEqual(r['records']['corn']['status'],'verified snapshot')
  self.assertEqual(r['records']['hydrogen']['status'],'published study reference')
  self.assertEqual(r['records']['propane']['price'],.935)
  self.assertEqual(r['records']['propane']['status'],'fetch failed')
if __name__=='__main__':unittest.main()
