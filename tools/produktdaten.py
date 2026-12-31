# Baut den lokalen Auszug aus Open Beauty Facts:
#   curl -O https://openfoodfacts-ds.s3.eu-west-3.amazonaws.com/en.openbeautyfacts.org.products.csv.gz
#   python3 tools/produktdaten.py en.openbeautyfacts.org.products.csv.gz daten/obf.json
import csv,gzip,sys,re,json,collections,html,datetime
csv.field_size_limit(10**9)
def ean(c):
    c=c.lstrip('0')
    if not c.isdigit() or not 7<=len(c)<=13: return None
    d=[int(x) for x in c.zfill(13)]
    return c if sum(v*(3 if i%2 else 1) for i,v in enumerate(d))%10==0 else None
def clean(t):
    t=html.unescape(t).replace('\xad','')
    m=list(re.finditer(r'(ingredients?|inhaltsstoffe|inci|ingr[ée]dients|bestandteile|zutaten|ingredienti|ingredientes)\b[^:]{0,40}:',t,re.I))
    if m: t=t[m[0].end():]
    t=re.sub(r'\s+',' ',t)
    out=[]
    for x in re.split(r',(?!\d)|[•·;|●∙]|\.\s+(?=[A-Z])|\s[-–*]\s',t):
        x=re.sub(r'^[\s*.:\-_]+|[\s*.:_°¹²]+$','',x)
        x=re.sub(r'\s*[\d.,]+\s*%','',x).strip()
        if x and len(x)<=80 and re.search(r'[A-Za-z]{2}',x): out.append(x)
    return out
def cap(x):
    x=x.lower()
    x=re.sub(r"(^|[\s/(\-])([a-zà-ü])",lambda m:m[1]+m[2].upper(),x)
    return re.sub(r'\b(Ci|Peg|Ppg|Edta|Pca|Np|Ap|Eop|Bht|Bha|Pvm|Vp)\b',lambda m:m[1].upper(),x)
rows=[];cnt=collections.Counter()
for x in csv.DictReader(gzip.open(sys.argv[1],'rt',encoding='utf-8',errors='replace'),delimiter='\t',quoting=csv.QUOTE_NONE):
    c=ean(x['code'] or '');n=re.sub(r'\s+',' ',html.unescape(x['product_name'] or '')).strip()
    if not c or len(n)<3 or len(x['ingredients_text'] or '')<20: continue
    l=[];[l.append(k) for k in map(cap,clean(x['ingredients_text'])) if k not in l]
    if len(l)<3: continue
    rows.append((c,n,html.unescape(x['brands_en'] or '').split(',')[0].strip(),l,x['last_modified_t'],x['countries_tags'] or '',x['quantity'] or '',int(float(x['unique_scans_n'] or 0))));cnt.update(l)
known={k for k,v in cnt.items() if v>=5}
good=[r for r in rows if sum(i in known for i in r[3])>=.6*len(r[3])]
print('mit Liste',len(rows),'lesbar',len(good),'davon Deutschland',sum('germany' in r[5] for r in good))
ids={};names=[]
def iid(k):
    if k not in ids: ids[k]=len(names);names.append(k)
    return ids[k]
order=collections.Counter(i for r in good for i in r[3])
for k,_ in order.most_common(): iid(k)
b36=lambda n:(lambda f:f(f,n))(lambda f,n:'0123456789abcdefghijklmnopqrstuvwxyz'[n] if n<36 else f(f,n//36)+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36])
seen={};lines=[]
for c,n,b,l,t,co,q,sc in good:
    if c in seen: continue
    seen[c]=1
    b=b.replace('-',' ').title()
    nm=n if not b or b.lower().replace(' ','') in n.lower().replace(' ','').replace('-','') else b+' '+n
    lines.append('\t'.join([c,nm[:90].replace('\t',' '),'d' if 'germany' in co else '',' '.join(b36(iid(i)) for i in l)]))
open(sys.argv[2],'w').write(json.dumps({'quelle':'Open Beauty Facts, ODbL 1.0','stand':datetime.date.today().isoformat(),'stoffe':'\n'.join(names),'produkte':'\n'.join(lines)},ensure_ascii=False,separators=(',',':')))
print(len(lines),'Produkte',len(names),'Stoffe')
