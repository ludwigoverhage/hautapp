// Erkennt Stoffe in Inhaltsstofflisten (INCI). Im Zweifel wird eher zu viel als zu wenig markiert.
// S: Auswahl im Fragebogen. Kürzel, Name, Muster für einzelne Listeneinträge.
const DUFT=/parf[uü]m|fragrance|\baroma\b|limon[eè]n|linal(o+l|yl)|gerany?l|carvone|vanillin|eucalyptol|anethole|terpin(eol|olene)|pinene|\bcamphor|\bmenthol|hexadecanolactone|hexamethylindanopyran|acetyl cedrene|acetyloctahydronaphthalene|trimethylbenzenepropanol|santalol|sclareol|caryophyllene|dimethyl phenethyl acetate|citronell|geraniol|citral|coumarin|cumarin|eugen(ol|yl)|farnesol|cinnamal|cinnamyl alcohol|benzyl cinnamate|isomethyl ionone|benz[yi]l ?(alcohol|salic|benzoate)|anise alcohol|hydroxycitronellal|lyral|lilial|butylphenyl methylpropional|evernia|(citrus|lavandula|mentha|eucalyptus|rosmarinus|pelargonium|cananga|melaleuca|santalum|rosa|cymbopogon|pogostemon|syzygium|eugenia)\b.*\boil/i;
export const S=[
['duft','Duftstoffe / Parfum',DUFT],
['urea','Harnstoff (Urea)',/^(hydroxyethyl )?urea\b|harnstoff/i],
['aha','Milch- und Glykolsäure (AHA)',/lactic acid|\blactate\b|\blactat\b|milchsäure|glycolic|glykolsäure|glycolsäure|(^|[^a-z])malic acid|äpfelsäure|mandelic|mandelsäure|tartaric|weinsäure|gluconolactone/i],
['nia','Niacinamid',/niacinamid|nicotinamid|nicotinsäureamid/i],
['hya','Hyaluronsäure',/h[yi]al[uy]r/i],
['bha','Salicylsäure und Salicylate',/sal[iy]c([iyíý](?!fol)|l)|willow|salix/i],
['aze','Azelainsäure',/azela/i],
['fett','Fettalkohole (z. B. Cetylalkohol)',/(cetearyl|cetyl|stearyl|cetylstearyl|behenyl|myristyl|arachidyl|lauryl|oleyl) ?-?(alcohol|alkohol)|alcohols\b|octyldodecanol|hexyldecanol|cetostearyl/i],
['phen','Phenoxyethanol',/phenox[yý]?[ -]?e[th]{2}|^phenoxy$/i],
['wachs','Bienenwachs',/cera alba|cera flava|(^|[^c] )beeswax|bienenwachs|propolis/i],
['shea','Sheabutter',/but[yi]ros?[a-z -]{0,6}[ -]?par[kc]i|butyrosperm|shea|karité/i],
['alk','Alkohol (denat.)',/alcohol denat|sd alcohol|^alcohol(?! ?denat)\b|^ethanol\b|(^|[\/(] ?)ethyl alcohol|^alkohol/i],
['lan','Lanolin / Wollwachs',/lanolin|wool ?(wax|fat)|wollwachs|adeps lanae|eucerit|\blanolat/i],
['par','Parabene',/paraben/i],
['pg','Propylenglykol',/(^|\(|[^i]\b)propyl[eéè]n[eé]? ?gl[yi][ck]ol/i]];
export const sn=k=>S.find(x=>x[0]===k)[1];

// Freie Eingaben: Muster für das, was Leute tippen, und Muster für die Schreibweise auf der Packung.
const A=[
[/eu[ck]al[iy]ptus/,/eucalypt/i],[/minz|\bmint|mentha/,/mentha|menthol|peppermint|spearmint/i],[/zimt|cinnamon/,/cinnam(al|yl|omum|aldeh)|cinnamon|zimt/i],[/zitrone(?!ns)|lemon|limette/,/citrus (limon|aurantifolia)|lemon|limonen|zitronenöl/i],[/rose(n|\b)(?!m)/,/\brosa\b|\brose\b/i],
[/milch(?!s)|\bmilk|casein|molke/,/\blac\b|\bmilk|casein|whey|lactis|milch(?!s)/i],[/kollagen|collagen/,/collagen|kollagen/i],[/koffein|coffein|caffein/,/caffeine|coffein|koffein/i],[/schwefel|sul(f|ph)ur\b/,/sul(f|ph)ur\b|schwefel/i],[/tranexam/,/tranexam/i],[/koji/,/kojic/i],[/rizinus|ricinus|castor/,/ricinus|castor|ricinoleat|rizinus/i],
[/^(sls|sles|sds)$|na(trium|)laur|sodium laur/,/sodium (lauryl|laureth|dodecyl) ?sulfate|natriumlaur/i],[/^(mit|mci|cmit|bit)$/,/isothiazolinon/i],[/perubalsam|balsam (of |)peru|myrox/,/myroxylon|balsam peru|peru ?balsam/i],[/kolophon|colophon|rosin/,/colophon|(^|[^y])rosin|abiet|kolophon/i],[/harnstof/,/^(hydroxyethyl )?urea\b/i],
[/tee ?baum|tea ?tree|melaleuca/,/melaleuca/i],[/kamille|chamomil/,/chamomilla|matricaria|anthemis|bisabolol/i],[/korbbl[üu]t/,/chamomilla|matricaria|anthemis|calendula|arnica|helianthus|achillea|echinacea|bisabolol/i],
[/erdnuss|arachis/,/arachis|peanut/i],[/mandel(?!s)|amygdalus/,/amygdalus|almond/i],[/n[uü]ss|\bnut/,/amygdalus|almond|corylus|hazel|juglans|walnut|macadamia|arachis|peanut|argania|anacardium|pistacia|bertholletia|shea|butyrospermum/i],
[/soja|\bsoy/,/soja|soy|lecithin/i],[/weizen|gluten|wheat/,/triticum|wheat|hordeum|secale/i],[/hafer|\boat|avena/,/avena|\boat/i],[/mais|\bcorn/,/zea mays|corn\b/i],[/\breis|\brice/,/oryza|\brice/i],[/raps|canola/,/brassica|canola|rapeseed/i],[/sonnenblume|sunflower/,/helianthus|sunflower/i],[/kokos|coconut/,/coco/i],[/palm/,/palm|elaeis/i],[/kakao|cocoa/,/theobroma|cacao/i],[/argan/,/argania/i],[/jojoba/,/simmondsia|jojoba/i],[/sesam/,/sesam/i],[/oliv/,/olea |olive|olivate/i],
[/aloe/,/aloe/i],[/ringelblume|calendula/,/calendula/i],[/arni[kc]a/,/arnica/i],[/lavendel|lavand/,/lavandula|linalool/i],[/rosmarin/,/rosmarinus/i],[/centella|\bcica|tigergras/,/centella|madecass|asiatic/i],[/süßholz|suessholz|lakritz|licorice/,/glycyrrh/i],[/gr[üu]ner tee|gr[üu]ntee|green tea/,/camellia/i],[/algen?\b|algae/,/chondrus|laminaria|algin|alga|plankton|carrageen/i],[/vanill/,/vanill/i],[/honig|honey/,/\bmel\b|honey/i],
[/panthenol|provitamin b5/,/panthenol|pantolactone/i],[/glycerin|glyzerin|glycerol/,/^glycerin$|^glycerol$/i],[/ceramid/,/ceramid/i],[/squalan/,/squalan/i],[/vitamin ?e\b|tocopher/,/tocopher/i],[/vitamin ?c\b|ascorb/,/ascorb/i],[/retin(ol|al|oid)|vitamin ?a\b/,/retin|adapalen/i],
[/mineral[öo]l|paraffin|vaselin|petrolat|erd[öo]l/,/paraffin|petrolatum|mineral oil|microcri?ystallin.*(wax|cera)|cera microcri|ceresin|vaselin|mineral ?öl/i],[/sili[ck]on|dimethi[ck]on/,/methicon|siloxan|silsesquioxan|polysilicone/i],[/\bpegs?\b|polyethylenglykol|macrogol/,/\bpeg\b|peg-|polysorbat|(ceteareth|isoceteth|laureth|steareth|ceteth|oleth)-|macrogol/i],
[/pentylengl|pentylene/,/pentylene glycol/i],[/butylengl|butylene/,/butylene glycol|butan-1,3-diol/i],[/hexandiol|hexanediol/,/hexanediol|hexan-1,2-diol/i],[/zitronens|citronens|citric/,/citric acid|citrat|citronensäure/i],[/benzoes|benzoat|benzoic/,/benzoic acid|sodium benzoate|natriumbenzoat/i],[/sorbins|kaliumsorbat|sorbic|potassium sorbate/,/sorbic acid|potassium sorbate/i],[/edta/,/edta|edetat/i],[/zink|zinc/,/zinc|zink/i],[/titan/,/titan|77891/i],[/octocr/,/octocryl/i],[/benzoylper/,/benzoyl peroxide/i],
[/formaldehyd/,/formaldehyd|dmdm|imidazolidinyl|diazolidinyl|quaternium-15|bronopol|2-bromo/i],[/isothiazol|\bmi\b|\bmci\b/,/isothiazolin/i],[/thiamidol/,/thiazolyl resorcinol|thiazol-2-yl/i],[/arbutin/,/arbutin/i],[/resorcin/,/resorcin/i],[/karmin|carmin/,/carmin|75470/i],[/chlorphenesin/,/chlorphenesin/i],[/bisabolol/,/bisabolol/i],[/allantoin/,/allantoin/i],[/benzylalk|benzyl alc/,/benzyl ?alcohol|benzylalkohol/i]];
// Stoffe aus der Auswahl, die jemand als Text eintippt
const SY=[['duft',/parf[uü]m|duft|fragrance|[äa]therische/],['urea',/^urea|harnstoff/],['aha',/milchs[äa]ure|fruchts[äa]ure|gl[yi][ck]ols[äa]ure|\baha\b|lactic|glycolic/],['nia',/nia[cz]inamid|nicotinamid|vitamin ?b3/],['hya',/h[yi]al+[uo]r+on/],['bha',/sali[cz]yl|\bbha\b|aspirin/],['aze',/a[zc]ela/],['fett',/fettalkohol|cet(yl|earyl|ylstearyl)|stearyl/],['phen',/phenoxy/],['wachs',/bienen|cera alba|beeswax|propolis/],['shea',/shea|butyrospermum|karit/],['alk',/^alkohol|^ethanol|^alcohol( denat.*)?$/],['lan',/lanolin|wollwachs|wollfett/],['par',/paraben/],['pg',/prop[yi]len ?gl|propylene gl/]];

export const parse=t=>{let s=String(t).replace(/­/g,'').replace(/^[\s\S]*?\b(ingredients|inhaltsstoffe|inci|bestandteile|zusammensetzung)\b[^:]{0,40}:/i,'');
 const comma=(s.match(/,(?!\d)|[•·;|●]/g)||[]).length;if(comma>1)s=s.replace(/-\s*\n\s*/g,'-').replace(/\s*\n\s*/g,' ');
 return s.split(/,(?!\d)|[•·;|●\n]|\.\s+(?=[A-Z])/).map(x=>x.replace(/\s+/g,' ').replace(/^\W*(inhaltsstoffe|ingredients|ingrédients|inci)\b(?!-)[^a-zäöü0-9]*/i,'').replace(/^[\s*.\-]+|[\s*.]+$/g,'')).filter(x=>x&&!/^\d+$/.test(x))};
export const terms=t=>String(t||'').split(/[,;\n]+|\s+und\s+/i).map(x=>x.trim()).filter(x=>x.length>1&&!/^(keine?|nichts|nein|unbekannt)$/i.test(x));
let vocab=[];export const learn=l=>{vocab=[...new Set([...vocab,...l.map(x=>x.toLowerCase())])]};
// Ein eingetippter Begriff wird zu {t, re, known, k}
export function term(t){const q=t.toLowerCase().trim(),s=SY.find(([,r])=>r.test(q));if(s)return{t,k:s[0],re:S.find(x=>x[0]===s[0])[2],known:true};
 const a=A.filter(([r])=>r.test(q));if(a.length)return{t,re:{test:x=>a.some(([,r])=>r.test(x))},known:true};
 const has=x=>q.length>3&&x.toLowerCase().includes(q);return{t,re:{test:has},known:vocab.some(has)}}
// Auf Packungen sind Wörter oft am Zeilenende getrennt, deshalb zusätzlich ohne Trennstrich prüfen
const T=(r,x)=>r.test(x)||(/-[a-z]/.test(x)&&r.test(x.replace(/-(?=[a-z])/g,'')));
export const has=list=>S.filter(([,,r])=>list.some(x=>T(r,x))).map(x=>x[0]);
// Treffer einer Liste gegen die Unverträglichkeiten: [{name, items}]
export function hits(list,a){const o=a.avoid.map(k=>({name:sn(k),items:list.filter(x=>T(S.find(s=>s[0]===k)[2],x))}));
 for(const t of terms(a.other).map(term))if(!(t.k&&a.avoid.includes(t.k)))o.push({name:t.t,items:list.filter(x=>T(t.re,x))});
 return o.filter(h=>h.items.length)}
export const unknown=a=>terms(a.other).map(term).filter(t=>!t.known).map(t=>t.t);
// Weitere übliche Stoffnamen, damit Fotos besser gelesen werden
learn('Limonene,Linalool,Citronellol,Geraniol,Citral,Coumarin,Eugenol,Isoeugenol,Farnesol,Benzyl Alcohol,Benzyl Benzoate,Benzyl Salicylate,Cinnamal,Hexyl Cinnamal,Hydroxycitronellal,Methylparaben,Ethylparaben,Propylparaben,Butylparaben,Methylisothiazolinone,Methylchloroisothiazolinone,Imidazolidinyl Urea,Diazolidinyl Urea,DMDM Hydantoin,Lanolin,Cera Alba,Propylene Glycol,Alcohol,Water,Aqua/Water,Mineral Oil,Isopropyl Alcohol,Myristyl Alcohol,Lauryl Alcohol,Octyldodecanol,Retinol,Retinal,Ascorbic Acid,Glycolic Acid,Mandelic Acid,Malic Acid,Tartaric Acid,Gluconolactone,Benzoic Acid,Sorbic Acid,Dehydroacetic Acid,Sodium Dehydroacetate,Chlorhexidine Digluconate,Triclosan,BHT,BHA,Cyclomethicone,Dimethiconol,Amodimethicone,Isohexadecane,Isododecane,Cetearyl Ethylhexanoate,Cetyl Palmitate,Stearic Acid,Palmitic Acid,PEG-8,PEG-40 Hydrogenated Castor Oil,Sodium Laureth Sulfate,Sodium Lauryl Sulfate,Cocamidopropyl Betaine,Decyl Glucoside,Lauryl Glucoside,Simmondsia Chinensis Seed Oil,Argania Spinosa Kernel Oil,Persea Gratissima Oil,Cocos Nucifera Oil,Olea Europaea Fruit Oil,Ricinus Communis Seed Oil,Melaleuca Alternifolia Leaf Oil,Calendula Officinalis Flower Extract,Aloe Barbadensis Leaf Extract,Lavandula Angustifolia Oil,Bisabolol,Allantoin,Panthenol,Tocopheryl Acetate,Octocrylene,Ethylhexyl Methoxycinnamate,Homosalate,CI 77491,CI 77492,CI 77499,CI 19140'.split(','));
export const inDict=x=>vocab.includes(x.toLowerCase());
const dist=(a,b,max)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];let m=i;for(let j=1;j<=b.length;j++)m=Math.min(m,c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1])));if(m>max)return 99;p=c}return p[b.length]};
const cap=x=>x.replace(/(^|[\s\/(-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Ci|Peg|Ppg|Edta|Pca|Np|Ap|Eop|Dmdm|Bht|Bha|Se|Vp|Ng)\b/g,m=>m.toUpperCase());
// Lesefehler vom Foto auf den ähnlichsten bekannten Stoffnamen korrigieren. Erkannte Reizstoffe bleiben unverändert
export function fix(list){return list.map(x=>{const q=x.toLowerCase().replace(/[^a-z0-9äöüß,\/\-() ]/g,'').trim();if(vocab.includes(q)||q.length<5)return x;const h=''+has([x]);
 const max=Math.floor(q.length*.2);let b=null,d=max+1;for(const v of vocab)if(Math.abs(v.length-q.length)<d){const n=dist(q,v,d-1);if(n<d){d=n;b=v}}return b&&(!h||h===''+has([b]))?cap(b):x})}
export const readable=(text,list)=>list.length>=3&&list.every(x=>x.length<=110);
export const PREG=/salicylic acid|salicylsäure|retin(ol|al|yl|oic)|tretinoin|adapalen|hydroquinon|hydrochinon|thiazolyl resorcinol/i;
