# Baut die lokalen Produktdaten: python3 -I produktdaten.py beauty.jsonl.gz products.jsonl.gz ausgabeordner [texte.jsonl]
# texte.jsonl: Texte der Packungsfotos aus dem offenen Bilddatensatz, siehe tools/fototexte.py
# Quellen: Open Beauty Facts und Open Products Facts (ODbL), https://static.openfoodfacts.org/data/ bzw. der öffentliche S3-Export.
import gzip,sys,re,json,collections,html,datetime,os
def ean(c):
    c=str(c or '').lstrip('0')
    if not c.isdigit() or not 7<=len(c)<=13: return None
    return c if sum(int(v)*(3 if i%2 else 1) for i,v in enumerate(c.zfill(13)))%10==0 else None
HEAD=re.compile(r'(ingredients?|inhaltsstoffe|inci|ingr[ée]dients|bestandteile|zutaten|ingredienti|ingredientes|sastojci|składniki|ingredientes)\b[^:]{0,40}:',re.I)
def split(t):
    t=html.unescape(t).replace('\xad','')
    m=list(HEAD.finditer(t))
    if m and len(t)-m[-1].end()>20: t=t[m[0].end():] if len(t)-m[0].end()>20 else t
    t=re.sub(r'\s+',' ',t);out=[]
    t=re.sub(r'(?<=[a-zäöü]) - (?=[a-zäöü])','',t) # Trennstriche vom Zeilenende
    for x in re.split(r',(?!\d)|[•·;|●∙]|\.\s+(?=[A-Z])|\s[-–*]\s',t):
        x=re.sub(r'^[\s*.:\-_]+|[\s*.:_°¹²]+$','',x);x=re.sub(r'\s*[\d.,]+\s*%','',x).strip()
        if x and re.search(r'[A-Za-z]{2}',x): out.append(x)
    return out
def cap(x):
    x=re.sub(r"(^|[\s/(\-])([a-zà-ü])",lambda m:m[1]+m[2].upper(),x.lower())
    return re.sub(r'\b(Ci|Peg|Ppg|Edta|Pca|Np|Ap|Eop|Bht|Bha|Pvm|Vp)\b',lambda m:m[1].upper(),x)
def text(x,f):
    v=(x.get(f) or '').strip()
    if v: return v
    for l in ('de','en','fr','es','it','nl','pl','xx'):
        v=(x.get(f+'_'+l) or '').strip()
        if v: return v
    for k,v in x.items():
        if re.fullmatch(f+'_[a-z]{2}',k) and isinstance(v,str) and v.strip(): return v.strip()
    return ''
ONLY=re.compile(r'klopapier|toilettenpapier|toilet paper|spülmittel|waschmittel|müllbeutel|küchenrolle|katzen|hunde|batterie|windeln|reiniger\b|geschirr|weichspüler|kerze|dishwash|detergent|laundry|lessive|toothbrush|zahnbürste|tampon|taschentücher|tissues|wattestäbchen|couches|papier toilette|vaisselle',re.I)
BAD=re.compile(r'tensid|agents de surface|cellulos[ei]? fib|fibres? de cellulose|polypropyl[eè]ne,|polyéthylène,|zellstoff|surfactants? [<5]|\btensioactif|tensioattivi|tensioactivos',re.I)
raw=[]
for src,f in enumerate(sys.argv[1:3]):
    for l in gzip.open(f,'rt',encoding='utf-8',errors='replace'):
        try:x=json.loads(l)
        except ValueError:continue
        c=ean(x.get('code'))
        if not c: continue
        n=re.sub(r'\s+',' ',re.sub(r'[\x00-\x1f\x7f-\x9f\u200b-\u200f\ufeff\ufffc\ufffd]','',html.unescape(text(x,'product_name')))).strip();b=html.unescape(x.get('brands') or '').split(',')[0].strip().replace('-',' ')
        if len(n)<3: n=re.sub(r'\s+',' ',html.unescape(text(x,'generic_name'))).strip()
        named=len(n)>=3
        if b and (not named or b.lower().replace(' ','') not in n.lower().replace(' ','').replace('-','')): n=(b.title()+' '+(n if named else '')).strip()
        q=(x.get('quantity') or '').strip()
        if not named and n: n+=(' '+q if q else '')+' (Name fehlt)'
        raw.append((c,n[:90].replace('\t',' '),named,text(x,'ingredients_text'),'en:germany' in (x.get('countries_tags') or []),int(x.get('last_modified_t') or 0),src))
# Häufige Stoffnamen aus sauber getrennten Listen sind das Wörterbuch für Listen ohne Kommas
cnt=collections.Counter();lists={}
for i,r in enumerate(raw):
    if len(r[3])>=20:
        s=split(r[3]);lists[i]=s
        if len(s)>4: cnt.update({x.lower() for x in s if len(x)<=60})
known={k for k,v in cnt.items() if v>=5}
single={k for k in known if ' ' not in k and cnt[k]>=12}
MAXW=9
key=lambda z:re.sub(r'\s+',' ',re.sub(r'\([^)]*\)?|["*)]',' ',z.lower())).strip()
known2=known|{key(k) for k in known}
isknown=lambda z:z.lower() in known or key(z) in known2 or any(y.strip() in known2 for y in z.lower().split('/') if len(y)>4)
def seg(x):
    """Langen Eintrag in bekannte Stoffnamen zerlegen. Unbekanntes bleibt als eigener Eintrag stehen."""
    w=x.split()
    if x.lower() in known or len(w)<3 or len(x)<=45 and len(w)<6: return [x]
    k=[re.sub(r'^[\W_]+|[.*:;_]+$','',y.lower()) for y in w];N=len(w)
    best=[(0,0,None)]*(N+1)
    for i in range(N-1,-1,-1):
        b=(best[i+1][0],best[i+1][1]-1,(i+1,False))
        for j in range(i+1,min(N,i+MAXW)+1):
            s=' '.join(k[i:j])
            if s in known and (j>i+1 or s in single):
                v=(best[j][0]+(j-i),best[j][1]-1,(j,True))
                if v[:2]>b[:2]: b=v
        best[i]=b
    if best[0][0]<(.5 if len(x)>80 else .9)*N or best[0][0]<3: return [x]
    out=[];i=0;buf=[]
    while i<N:
        j,ok=best[i][2]
        if ok:
            if buf: out.append(' '.join(buf));buf=[]
            out.append(' '.join(k[i:j]))
        else: buf.append(w[i])
        i=j
    if buf: out.append(' '.join(buf))
    return [y for y in out if re.search(r'[A-Za-z]{2}',y)]
good={};names={};stat=collections.Counter()
for i,(c,n,named,t,de,y,src) in enumerate(raw):
    l=[]
    for x in lists.get(i,[]):
        for z in seg(x):
            z=cap(z)
            while len(z)>80: l.append(z[:80]);z=z[80:] # nichts stillschweigend weglassen
            if z and z not in l: l.append(z)
    read=sum(isknown(z) for z in l)
    full=len(l)>=3 and read>=.6*len(l) and read>=3 or len(l) in (1,2) and read==len(l) and len(t)>=8
    if n and full and not ONLY.search(n) and not BAD.search(t) and not(src and sum(bool(re.match(r'aqua|water|glycerin|parfum|.*(alcohol|oil|extract|acid|stearate|sulfate)\b',z,re.I)) for z in l)<2):
        if c not in good or good[c][3]<y: good[c]=(n,l,de,y)
        stat['liste',src]+=1
    elif named and not src and not ONLY.search(n) and re.search(r'[A-Za-z]{3}',n) and not re.fullmatch(r'[\d\s]+',n):
        names[c]=(n,de)
# Produkte ohne Liste: Inhaltsstoffe aus dem gelesenen Text der Packungsfotos
dele=lambda w:{w}|{w[:i]+w[i+1:] for i in range(len(w))}
near={}
for k in known:
    if len(k)>=8 and cnt[k]>=12:
        for d in dele(k): near.setdefault(d,k)
# Gelesener Text verliert oft Leerzeichen: ohne Leerzeichen vergleichen
eng=lambda z:re.sub(r'[\s.\-]+','',z.lower());dicht={}
for k in sorted(known,key=lambda k:cnt[k]):
    if len(k)>=8: dicht[eng(k)]=k
nah={}
for k,v in dicht.items():
    if len(k)>=9 and cnt[v]>=12:
        for d in dele(k): nah.setdefault(d,v)
def repair(z):
    k=z.lower()
    if not isknown(z) and len(k)>=8:
        e=eng(z)
        if e in dicht: return dicht[e]
        for d in dele(e):
            if d in nah and re.findall(r'\d+',nah[d])==re.findall(r'\d+',k): return nah[d]
    if isknown(z) or len(k)<8: return z
    for d in dele(k):
        if d in near and abs(len(near[d])-len(k))<2 and re.findall(r'\d+',near[d])==re.findall(r'\d+',k): return near[d]
    return z
START=re.compile(r'\b(ingredients?|[il1]?n?[gq]redients?|[a-z]{0,6}edients?|sasto[ijl]c[il1]|inhaltsstoffe|inci|ingr[ée]dients?|bestandteile|zutaten|ingredienti|ingredient[eë]n|ingredientes|składniki|sastojci|složení|összetevők|ingrediente)\b[^:,]{0,45}[:;.]?|\b(?=(?:aqua|water)\b\s*[,/(·•-])',re.I)
DUFT=('linalool','limonene','citronellol','geraniol','coumarin','hexyl cinnamal','benzyl salicylate')
def teile(x):
    for z in seg(x):
        if '-' in z and not isknown(repair(z)): # Bindestrich als Trennzeichen zwischen zwei bekannten Stoffen
            w=z.split('-')
            for i in range(1,len(w)):
                a,b='-'.join(w[:i]).strip(),'-'.join(w[i:]).strip()
                if len(a)>3 and len(b)>3 and isknown(repair(a)) and isknown(repair(b)): yield a;yield b;break
            else: yield z
        else: yield z
def fromtext(t):
    # Typische Lesefehler: ! und | statt l, hochgestellte Zeichen hinter Bio-Zutaten, Cl statt CI
    t=re.sub(r'(?<=[A-Za-z])[!|](?=[a-z ])','l',t);t=re.sub(r"[*°™®’‘”“\"']+(?=\s*[,.\n-])",'',t);t=re.sub(r'(?<=[a-zA-Z])[¹²³]','',t);t=re.sub(r'(?<=[A-Za-z])[.](?=[A-Z])',', ',t);t=re.sub(r'\b[CG][l1|] ?(?=\d{5})','CI ',t)
    t=re.sub(r'(?<=[a-zA-Z])-[ ]*\n\s*(?=[a-zA-Z])','',t);t=re.sub(r'\s*\n\s*',' ',t);best=[]
    for m in list(START.finditer(t))[:14]:
        out=[];miss=0
        for x in split('x,'+t[m.end():m.end()+2600])[1:] if m.group().strip() else split(t[m.start():m.start()+2600]):
            for z in teile(x):
                z=repair(z);k=isknown(z)
                if not k and len(z)>70:miss=9
                else: out.append((z,k));miss=0 if k else miss+1
                if miss>=3:break
            if miss>=3:break
        while out and not out[-1][1]: out.pop()
        if sum(k for _,k in out)>sum(k for _,k in best): best=out
    l=[]
    for z,_ in best:
        z=cap(z)[:80]
        if z not in l: l.append(z)
    # Stehen im übrigen Text weitere Duftstoffe oder mehrere bekannte Stoffe, ist die Liste abgerissen: verwerfen
    j=' '.join(l).lower()
    if any(w in t.lower() and w not in j for w in DUFT): return []
    if sum(1 for x in {z.lower() for z in split('x,'+t)} if len(x)>7 and x in known and x not in j)>=3: return []
    return l if len(l)>=6 and best[0][1] and (erste[l[0].lower()]>=12 or re.match(r'(aqua|water|eau)\b',l[0],re.I)) and sum(k for _,k in best)>=.85*len(best) else []
# Übliche erste Stoffe: fängt eine gelesene Liste anders an, fehlt wahrscheinlich ihr Anfang
erste=collections.Counter(g[1][0].lower() for g in good.values())
foto=set()
if len(sys.argv)>4:
    T={}
    for z in open(sys.argv[4],encoding='utf-8'):
        c,i,ing,t=json.loads(z)
        if t and c in names and c not in good:
            l=max((fromtext(v) for v in ([y for v in t for y in (v,'\n'.join(v.split('\n')[::-1]))] if isinstance(t,list) else [t])),key=len,default=[])
            if l and (c not in T or (ing,len(l))>(T[c][1],len(T[c][0]))): T[c]=(l,ing)
    for c,(l,_) in T.items(): good[c]=(names[c][0],l,names[c][1],0);foto.add(c)
    print('aus Fotos',len(foto),'DE',sum(names[c][1] for c in foto))
order=collections.Counter(z for g in good.values() for z in g[1]);ids={k:i for i,(k,_) in enumerate(order.most_common())}
def b36(n):
    s=''
    while True:
        n,r=divmod(n,36);s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
        if not n: return s
out=sys.argv[3];day=datetime.date.today().isoformat()
P='\n'.join('\t'.join([c,n,('%02d'%(datetime.datetime.fromtimestamp(y,datetime.UTC).year%100) if y else 'f')+('d' if de else ''),' '.join(b36(ids[z]) for z in l)]) for c,(n,l,de,y) in good.items())
W=sorted((c,v) for c,v in names.items() if c not in good)
json.dump({'quelle':'Open Beauty Facts und Open Products Facts, ODbL 1.0','stand':day,'stoffe':'\n'.join(ids),'produkte':P},open(os.path.join(out,'obf.json'),'w'),ensure_ascii=False,separators=(',',':'))
json.dump({'quelle':'Open Beauty Facts, ODbL 1.0','stand':day,'namen':'\n'.join(f'{c}\t{n}'+('\td' if de else '') for c,(n,de) in W)},open(os.path.join(out,'namen.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('mit Liste',len(good),'DE',sum(g[2] for g in good.values()),dict(stat),'| nur Name',len(W),'DE',sum(v[1] for _,v in W),'| Stoffe',len(ids))
