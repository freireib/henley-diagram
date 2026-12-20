"""Update public benchmark observations, without touching dated/manual/study references."""
import csv, datetime as dt, io, json, math, pathlib, re, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

ROOT=pathlib.Path(__file__).resolve().parents[1]
def read(name): return json.loads((ROOT/name).read_text())
def download(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Henley-Diagram/0.8 (public benchmark refresh)'})
    with urllib.request.urlopen(req,timeout=25) as response:
        return response.read(2_000_000).decode('utf-8-sig')
def number(value):
    return float(value.replace(',','').replace('$','').strip())
def latest_fred(spec, now):
    start=(now.date()-dt.timedelta(days=365)).isoformat()
    url='https://fred.stlouisfed.org/graph/fredgraph.csv?'+urllib.parse.urlencode({'id':spec['series'],'cosd':start})
    rows=csv.DictReader(io.StringIO(download(url)))
    best=None
    for row in rows:
        try:
            date=dt.date.fromisoformat(row.get('observation_date') or row.get('DATE'))
            price=float(row[spec['series']])*spec['multiplier']
            if not math.isfinite(price) or abs(price)>=1e6 or date>now.date(): continue
            if best is None or date>best[0]: best=(date,price)
        except (ValueError,TypeError,KeyError): continue
    if best is None: raise ValueError('No valid FRED observation')
    return dict(price=best[1],date=best[0].isoformat(),url='https://fred.stlouisfed.org/series/'+spec['series'])

class TableText(HTMLParser):
    """Collect discrete table rows plus text; do not require external parser packages."""
    def __init__(self,html):
        super().__init__(convert_charrefs=True)
        self.rows=[];self.row=None;self.cell=None;self.parts=[]
        self.feed(html)
    def handle_starttag(self,tag,attrs):
        if tag=='tr': self.row=[]
        elif tag in ('td','th') and self.row is not None:self.cell=[]
    def handle_data(self,data):
        self.parts.append(data)
        if self.cell is not None:self.cell.append(data)
    def handle_endtag(self,tag):
        if tag in ('td','th') and self.cell is not None and self.row is not None:
            self.row.append(' '.join(' '.join(self.cell).split()));self.cell=None
        elif tag=='tr' and self.row is not None:
            self.rows.append(self.row);self.row=None;self.cell=None
    @property
    def text(self):return ' '.join(' '.join(self.parts).split())
MONTHS={dt.date(2000,i,1).strftime('%B'):i for i in range(1,13)}
MONTH_PATTERN='|'.join(MONTHS)
def period(text):
    m=re.search(r'Data for ('+MONTH_PATTERN+r') (20\d\d)',text,re.I)
    if not m:raise ValueError('EIA report date not found')
    return dt.date(int(m.group(2)),MONTHS[m.group(1).capitalize()],1)
def parse_coal(html):
    page=TableText(html);date=period(page.text)
    # Last relevant monthly row in current release (previous years also shown).
    months={date.strftime('%B').lower(),date.strftime('%b').lower()}
    if date.month==9:months.add('sept')
    matching=[r for r in page.rows if len(r)>=5 and r[0].lower().rstrip('.') in months]
    if not matching:raise ValueError('EIA coal monthly row not found')
    receipts,tons,cost_mmbtu,cost_ton=map(number,matching[-1][1:5])
    h=receipts/tons
    if not (5<h<40 and 0<cost_ton<1000 and abs(cost_ton/h-cost_mmbtu)<.04):raise ValueError('Coal row fails energy/price cross-check')
    factor=1.102311310924388
    return dict(price=cost_ton*factor,date=date.isoformat(),hhv=h*factor,lhv=h*factor*.95,note=f'{cost_ton:.2f} USD/short ton and {receipts:g} billion Btu / {tons:g} thousand short tons; both converted to metric tonne. LHV estimated at 95% of HHV. Mixed coal ranks; utility receipts.')
def parse_industrial(html):
    page=TableText(html);date=period(page.text)
    r=next((r for r in page.rows if len(r)>=8 and r[0].lower()=='industrial'),None)
    if not r:raise ValueError('EIA industrial row not found')
    # ES1.A columns: sector; 3 sales; 3 revenue; 3 average price.
    sales,revenue,price=number(r[1]),number(r[4]),number(r[7])
    if not (sales>0 and revenue>0 and .5<price<100 and abs(100*revenue/sales-price)<.15):raise ValueError('Industrial price/sales cross-check failed')
    return dict(price=price,date=date.isoformat())
def parse_pellets(html):
    page=TableText(html)
    m=re.search(r'Domestic sales of densified biomass fuel in ('+MONTH_PATTERN+r') (20\d\d) were [\d,.]+ million tons and averaged \$([\d,.]+) per ton',page.text,re.I)
    if not m:raise ValueError('Domestic biomass sales summary not found')
    price=number(m.group(3))
    if not 0<price<2000:raise ValueError('Unexpected biomass price')
    return dict(price=price,date=dt.date(int(m.group(2)),MONTHS[m.group(1).capitalize()],1).isoformat())
EIA={
 'eia_coal':('https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=table_4_02',parse_coal),
 'eia_industrial':('https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=table_es1a',parse_industrial),
 'eia_pellets':('https://www.eia.gov/biofuels/biomass/',parse_pellets)}
SPOT_FALLBACK={
 'DPROPANEMBTX':'https://www.eia.gov/dnav/pet/hist/eer_epllpa_pf4_y44mb_dpgD.htm',
 'DDFUELUSGULF':'https://www.eia.gov/dnav/pet/hist/EER_EPD2DXL0_PF4_RGC_DPGD.htm'}
def parse_daily_spot(html,now,absolute_limit=100):
    page=TableText(html);best=None
    for row in page.rows:
        if len(row)<2:continue
        match=re.match(r'^(20\d\d)\s+([A-Za-z]{3})-?\s*(\d{1,2})\s+to\s+',row[0])
        if not match:continue
        try: start=dt.datetime.strptime(' '.join(match.groups()),'%Y %b %d').date()
        except ValueError:continue
        for offset,v in enumerate(row[1:6]):
            try:
                date=start+dt.timedelta(days=offset);price=number(v)
                if date>now.date() or not -absolute_limit<price<absolute_limit:continue
                if best is None or date>best[0]:best=date,price
            except ValueError:continue
    if best is None:raise ValueError('No valid EIA daily spot observations')
    return dict(price=best[1],date=best[0].isoformat())
def parse_monthly_row(html, label, now):
    # EIA legacy tables list six recent month columns; unavailable W/NA/blank
    # cells retain their positions and are never interpreted as zero.
    rows=TableText(html).rows
    dates=[]
    for row in rows:
        candidate=[(i,x) for i,x in enumerate(row) if re.fullmatch(r'[A-Za-z]{3}-[0-9]{2}',x)]
        if len(candidate)>=2:
            dates=[dt.datetime.strptime(x,'%b-%y').date().replace(day=1) for _,x in candidate]
            break
    if not dates:raise ValueError('Monthly date header not found')
    best=None
    for row in rows:
        for i,x in enumerate(row):
            if x.casefold()!=label.casefold():continue
            values=row[i+1:i+1+len(dates)]
            if len(values)!=len(dates):continue
            for date,v in zip(dates,values):
                try:price=number(v)
                except ValueError:continue
                if date<=now.date() and 0<price<1000 and (best is None or date>best[0]):best=date,price
    if best is None:raise ValueError('No reported price for '+label)
    return dict(price=best[1],date=best[0].isoformat())

def parse_state_electricity(html,label):
    page=TableText(html);date=period(page.text)
    # State, residential current/prior, commercial current/prior, industrial current/prior...
    row=next((r for r in page.rows if len(r)>=11 and r[0].casefold()==label.casefold()),None)
    if not row:raise ValueError('State electricity row not found')
    price=number(row[5])
    if not .5<price<100:raise ValueError('Unexpected industrial electricity price')
    return dict(price=price,date=date.isoformat())

def parse_pellets_export(html):
    page=TableText(html)
    m=re.search(r'Exports in ('+MONTH_PATTERN+r') (20\d\d) were [\d,.]+ million tons and averaged \$([\d,.]+) per ton',page.text,re.I)
    if not m:raise ValueError('Biomass export summary not found')
    price=number(m.group(3))
    if not 0<price<2000:raise ValueError('Unexpected export price')
    return dict(price=price,date=dt.date(int(m.group(2)),MONTHS[m.group(1).capitalize()],1).isoformat())

def latest(spec, now):
    method=spec.get('adapter','fred')
    history=spec.get('history_url')
    if method=='eia_monthly_row':return dict(parse_monthly_row(download(history),spec['series_row'],now),url=history)
    if method=='eia_state_electricity':return dict(parse_state_electricity(download(history),spec['series_row']),url=history)
    if method=='eia_pellets_export':
        u='https://www.eia.gov/biofuels/biomass/'
        return dict(parse_pellets_export(download(u)),url=u)
    if method=='eia_daily':
        return dict(parse_daily_spot(download(history),now,1000 if spec['unit']=='$/bbl' else 100),url=history)
    if method=='fred':
        history=history or SPOT_FALLBACK.get(spec['series'])
        if not history:return latest_fred(spec,now)
        # Both are public EIA observations. Try each; select the newest valid date.
        alternatives=[]
        try:alternatives.append(latest_fred(spec,now))
        except Exception as e:print(spec['id'],'FRED:',type(e).__name__,str(e))
        try:
            u=history
            alternatives.append(dict(parse_daily_spot(download(u),now,1000 if spec['unit']=='$/bbl' else 100),url=u))
        except Exception as e:print(spec['id'],'EIA:',type(e).__name__,str(e))
        if not alternatives:raise ValueError('Both FRED and direct EIA failed')
        return max(alternatives,key=lambda r:r['date'])
    url,parser=EIA[method]
    return dict(parser(download(url)),url=url)
def refresh(snapshot,specs,now):
    def one(spec):
        old=snapshot['records'][spec['id']]
        if spec.get('adapter') in ('manual','reference'):return spec['id'],old
        try:
            observation=latest(spec,now)
            date=dt.date.fromisoformat(observation['date'])
            if observation['date']<old['date'] or date>now.date():raise ValueError('Observation date regressed or future')
            return spec['id'],{**old,**observation,'status':'retrieved'}
        except Exception as e:
            print(spec['id'],type(e).__name__,str(e))
            return spec['id'],{**old,'status':'fetch failed'}
    with ThreadPoolExecutor(max_workers=4) as pool:snapshot['records']=dict(pool.map(one,specs))
    snapshot['checked_at']=now.isoformat(timespec='seconds')
    return snapshot
def main():
    snapshot=refresh(read('market.json'),read('market-series.json'),dt.datetime.now(dt.timezone.utc))
    target=ROOT/'market.json';temp=target.with_suffix('.tmp')
    temp.write_text(json.dumps(snapshot,indent=2)+'\n');temp.replace(target)
    for key,value in snapshot['records'].items():print(key,value['date'],value['price'],value['status'])
if __name__=='__main__':main()
