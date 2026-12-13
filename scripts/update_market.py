"""Refresh latest public benchmark observations; preserve last good data on failure."""
import csv, datetime as dt, io, json, math, pathlib, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
ROOT=pathlib.Path(__file__).resolve().parents[1]
def read(name): return json.loads((ROOT/name).read_text())
def latest(spec, now):
    start=(now.date()-dt.timedelta(days=365)).isoformat()
    url='https://fred.stlouisfed.org/graph/fredgraph.csv?'+urllib.parse.urlencode({'id':spec['series'],'cosd':start})
    req=urllib.request.Request(url,headers={'User-Agent':'Henley-Diagram/0.4 (public benchmark refresh)'})
    with urllib.request.urlopen(req,timeout=25) as response:
        raw=response.read(2_000_000).decode('utf-8-sig')
    rows=csv.DictReader(io.StringIO(raw))
    best=None
    for row in rows:
        try:
            date=dt.date.fromisoformat(row.get('observation_date') or row.get('DATE'))
            price=float(row[spec['series']])*spec['multiplier']
            if not math.isfinite(price) or abs(price)>=1e6 or date>now.date(): continue
            if best is None or date>best[0]: best=(date,price)
        except (ValueError,TypeError,KeyError): continue
    if best is None: raise ValueError('No valid observation')
    return {**{k:v for k,v in spec.items() if k!='id'},'price':best[1],'date':best[0].isoformat(),'url':'https://fred.stlouisfed.org/series/'+spec['series'],'status':'retrieved'}
def main():
    now=dt.datetime.now(dt.timezone.utc); snapshot=read('market.json'); specs=read('market-series.json')
    def one(spec):
        old=snapshot['records'][spec['id']]
        try:
            new=latest(spec,now)
            if new['date']<old['date']: raise ValueError('Observation date regressed')
            return spec['id'],new
        except Exception as e:
            print(spec['id'],type(e).__name__,str(e))
            return spec['id'],{**old,'status':'fetch failed'}
    with ThreadPoolExecutor(max_workers=4) as pool: snapshot['records']=dict(pool.map(one,specs))
    snapshot['checked_at']=now.isoformat(timespec='seconds')
    target=ROOT/'market.json'; temp=target.with_suffix('.tmp')
    temp.write_text(json.dumps(snapshot,indent=2)+'\n'); temp.replace(target)
    for key,value in snapshot['records'].items(): print(key,value['date'],value['price'],value['status'])
if __name__=='__main__': main()
