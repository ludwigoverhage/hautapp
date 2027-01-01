# Zutatenfotos von Open Beauty Facts lesen: python3 -I fotos_lesen.py offen.json ausgabe.jsonl teil teile
import json,sys,urllib.request,io,os,time,logging
from PIL import Image,ImageOps
import numpy as np
from rapidocr import RapidOCR
logging.disable(50);Image.MAX_IMAGE_PIXELS=60_000_000
SRC,OUT,A,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
R=RapidOCR(params={"Global.text_score":0.0,"Det.box_thresh":0.4,"Global.use_cls":True,"EngineConfig.onnxruntime.intra_op_num_threads":1,"EngineConfig.onnxruntime.inter_op_num_threads":1})
done={json.loads(l)[0] for l in open(OUT)} if os.path.exists(OUT) else set()
def text(im):
    x=R(im)
    if x.txts is None: return ''
    b=[(float(p[:,0].min()),float(p[:,1].mean()),float(p[:,1].max()-p[:,1].min()),t) for p,t in zip(np.array(x.boxes),x.txts)]
    b.sort(key=lambda z:z[1]);rows=[]   # Teile derselben Zeile zusammensetzen
    for z in b:
        if rows and abs(rows[-1][-1][1]-z[1])<.5*min(z[2],rows[-1][-1][2]): rows[-1].append(z)
        else: rows.append([z])
    return '\n'.join(' '.join(z[3] for z in sorted(r)) for r in rows)
with open(OUT,'a') as o:
    for k,c,r,_ in json.load(open(SRC))[A::N]:
        if k in done: continue
        z=c.lstrip('0');z=z.zfill(13) if len(z)>8 else z.zfill(8);P=f'{z[:3]}/{z[3:6]}/{z[6:9]}/{z[9:]}' if len(z)==13 else z
        try:
            T=[]
            for lg,rev,_ in r[:2]:
                d=urllib.request.urlopen(urllib.request.Request(f'https://images.openbeautyfacts.org/images/products/{P}/ingredients_{lg}.{rev}.full.jpg',headers={'User-Agent':'ingredient-reader/1.0'}),timeout=25).read()
                im=ImageOps.exif_transpose(Image.open(io.BytesIO(d))).convert('RGB');im.thumbnail((2000,2000))
                if max(im.size)<700: im=im.resize((im.width*2,im.height*2))
                if im.height>im.width*3: im=im.rotate(90,expand=True)
                T.append(text(np.array(im)[:,:,::-1]))
            w=[k,'z',True,T]
        except Exception as e: w=[k,'z',True,None,repr(e)[:80]]
        o.write(json.dumps(w,ensure_ascii=False)+'\n');o.flush()
