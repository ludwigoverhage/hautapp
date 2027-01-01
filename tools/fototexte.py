# Holt die bereits gelesenen Texte der Packungsfotos für Produkte ohne Zutatenliste.
# Aufruf: python3 -I fototexte.py namen.json beauty.jsonl.gz keys.gz arbeitsordner
# keys.gz: https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/data_keys.gz
import sys,os
NAMEN,BEAUTY,KEYS,ORDNER=sys.argv[1:5]
# alle Bildnummern je Produkt ohne Liste, Zutatenfotos zuerst
import json,gzip,collections
W={z.split('\t')[0] for z in json.load(open(NAMEN))['namen'].split('\n')}
out=[];st=collections.Counter()
for l in gzip.open(BEAUTY,'rt'):
    x=json.loads(l);c=str(x.get('code',''));k=c.lstrip('0')
    if k not in W: continue
    im=x.get('images') or {};a=[];ing=[]
    if 'selected' in im or 'uploaded' in im:
        st['neu']+=1;a=[i for i in (im.get('uploaded') or {}) if i.isdigit()]
        ing=[str(v.get('imgid')) for v in ((im.get('selected') or {}).get('ingredients') or {}).values() if isinstance(v,dict)]
    else:
        st['alt' if im else 'ohne']+=1;a=[i for i in im if i.isdigit()]
        ing=[str(v.get('imgid')) for q,v in im.items() if q.startswith('ingredients') and isinstance(v,dict)]
    ing=[i for i in dict.fromkeys(ing) if i.isdigit()];a=[i for i in a if i not in ing]
    st['mit zutat']+=bool(ing);st['bilder']+=len(a)+len(ing)
    if a or ing: out.append([k,ing,a])
json.dump(out,open(os.path.join(ORDNER,'alle.json'),'w'));print(st,len(out))
import json,gzip,re,urllib.request,concurrent.futures as cf,sys,time,os
A={};O={k:(i,a) for k,i,a in json.load(open(os.path.join(ORDNER,'alle.json')))}
for l in gzip.open(KEYS,'rt'):
    l=l.strip()
    if not l.endswith('.json.gz'): continue
    p=l.split('data/')[-1][:-8].split('/');k=''.join(p[:-1]).lstrip('0')
    if k in O: A.setdefault(k,{})[p[-1]]='data/'+l.split('data/')[-1]
J=[(k,n,u,n in O[k][0]) for k,v in A.items() for n,u in v.items()]
print('Produkte mit Texten',len(A),'davon Zutatenfoto',len({j[0] for j in J if j[3]}),'Texte',len(J),flush=True)
def g(j):
    for t in range(3):
        try:
            d=json.loads(gzip.decompress(urllib.request.urlopen('https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/'+j[2],timeout=20).read()))
            r=(d.get('responses') or [{}])[0];return j[0],j[1],j[3],(r.get('fullTextAnnotation') or {}).get('text','')
        except Exception as e: time.sleep(.4)
    return j[0],j[1],j[3],None
with cf.ThreadPoolExecutor(32) as e,open(os.path.join(ORDNER,'texte.jsonl'),'w') as f:
    n=b=0
    for r in e.map(g,J):
        n+=1;b+=r[3] is None
        f.write(json.dumps(r,ensure_ascii=False)+'\n')
print('geladen',n,'Fehler',b)
