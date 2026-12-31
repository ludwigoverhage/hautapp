// Allgemeine Note von 1 bis 10 aus der Inhaltsstoffliste, unabhängig vom Profil. Eigene Regeln, vor dem Start fachlich prüfen lassen.
// Die Liste nennt keine Mengen. Stoffe stehen aber nach Menge sortiert, zumindest bis etwa 1 %. Deshalb zählt bei manchen die Position.
const ALLERG=/^(d-)?limonene|^linalool|citronellol|geraniol|^citral|coumarin|eugenol|farnesol|cinnamal|cinnamyl|isomethyl ionone|benzyl (salicylate|benzoate)|hydroxycitronellal|evernia/i;
const PLUS=[
[1,99,/^(glycerin|glycerol)$|butylene glycol$|propanediol|pentylene glycol|^urea\b|harnstoff|hyaluron|sodium pca|saccharide isomerate|^sorbitol/i,'bindet Feuchtigkeit'],
[1,99,/ceramid|^cholesterol|phytosphingosin/i,'stärkt die Hautbarriere'],
[1,99,/panthenol|allantoin|bisabolol|madecass|centella|niacinamid|avena sativa|glycyrrh/i,'beruhigt die Haut'],
[1,8,/squalan|butyrospermum|petrolatum|paraffin|triglyceride|dimethicone$|seed oil|kernel oil|fruit oil|canola oil|theobroma|hydrogenated polyisobutene|^mineral oil/i,'hält Feuchtigkeit in der Haut'],
[1,99,/^salicylic acid|^azelaic|thiazolyl|arbutin|^retin(ol|al)$|^ascorbic acid|ascorbyl|glycolic acid|triazone|methoxyphenyl triazine|^zinc oxide|hydroxybenzoyl hexyl benzoate/i,'enthält einen Wirkstoff oder UV-Filter']];
const MINUS=[
[1.5,99,/parf[uü]m|fragrance|^aroma$/i,'enthält Parfum, das häufig Allergien auslöst'],
[1,99,/(citrus|lavandula|mentha|eucalyptus|rosmarinus|pelargonium|cananga|melaleuca|santalum|rosa|cymbopogon).*\boil/i,'enthält ätherische Öle'],
[1.5,5,/alcohol denat|sd alcohol|^alcohol$|^ethanol/i,'viel Alkohol, der austrocknen kann'],
[3,99,/isothiazolin/i,'Konservierer mit hohem Allergierisiko'],
[2,99,/dmdm|imidazolidinyl|diazolidinyl|quaternium-15|bronopol|2-bromo/i,'Konservierer, der Formaldehyd abgibt'],
[2,99,/sodium (lauryl|laureth|coco) ?sulfate/i,'enthält ein starkes Tensid']];
const WASH=/laureth sulfate|lauryl sulfate|coco-sulfate|cocamidopropyl|(coco|decyl|lauryl|capryl[a-z/]*)[ -]glucoside|cocoyl|lauroyl (methyl )?(iseth|gluta|sarcos)|cocoampho|\bsoap\b|sodium (palmate|cocoate|tallowate)/i;
const WORT=['','Schwach','Schwach','Eher schwach','Eher schwach','Mittel','Mittel','Gut','Gut','Sehr gut','Sehr gut'];
export function rate(list){
 if(list.slice(0,7).filter(x=>WASH.test(x)).length>1)return{wash:true};
 const run=t=>t.map(([w,pos,r,text])=>({w,text,items:list.filter((x,i)=>i<pos&&r.test(x))})).filter(x=>x.items.length);
 const plus=run(PLUS),minus=run(MINUS),al=list.filter(x=>ALLERG.test(x)),duft=al.length||minus.some(m=>/Parfum|Öle/.test(m.text));
 if(al.length)minus.push({w:Math.min(1.5,al.length*.5),text:'enthält bekannte Duftstoff-Allergene',items:al});
 if(!duft)plus.push({w:1,text:'ohne Duftstoffe',items:[]});
 const s=4+plus.reduce((a,x)=>a+x.w,0)-minus.reduce((a,x)=>a+x.w,0),n=Math.max(1,Math.min(10,Math.round(s)));
 return{n,wort:WORT[n],plus,minus}}
