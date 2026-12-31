// Bewertung für Haut, die zu perioraler Dermatitis (POD) neigt. Kosmetische Hinweise, keine Behandlung. Fachlich zu prüfen.
// Quellen: DermNet „Periorificial dermatitis“, Medscape 1071128, StatPearls NBK525968 (okklusive Paraffin- und Vaselinepflege, Isopropylmyristat,
// mineralische Sonnenfilter bei Kindern, Foundation über Creme). Duftstoffe, Tenside, Alkohol und starke Wirkstoffe sind eigene Annahmen, weil sie reizen können.
const R=[
[4,10,/petrolatum|vaselin|paraffin|mineral oil|cera microcri|microcrystalline wax|ozokerit|ceresin/i,'Vaseline oder Paraffin, dichtet die Haut ab'],
[1,99,/petrolatum|vaselin|paraffin|mineral oil|cera microcri|microcrystalline wax|ozokerit|ceresin/i,'etwas Vaseline oder Paraffin',10],
[4,99,/isopropyl myristate/i,'Isopropylmyristat, gilt als möglicher Auslöser'],
[3,99,/zinc oxide|titanium dioxide|ci 77891|ci 77947/i,'mineralische Filter oder Pigmente, möglicher Auslöser'],
[2,99,/parf[uü]m|fragrance|^aroma$|limonene|linalool|citronellol|geraniol|coumarin|eugenol|cinnam(al|yl alc)/i,'Duftstoffe, können reizen'],
[3,99,/sodium (lauryl|laureth|coco) ?sulfate/i,'starkes Tensid, trocknet aus'],
[3,5,/alcohol denat|sd alcohol|^alcohol$|^ethanol/i,'viel Alkohol, kann reizen'],
[4,14,/^salicylic acid|^(glycolic|mandelic|lactic) acid|^retin(ol|al|aldehyde)\b|retinoate|benzoyl peroxide/i,'starker Wirkstoff, kann reizen']];
export function pod(list){const minus=R.map(([w,max,r,text,min=0])=>({w,text,items:list.filter((x,i)=>i>=min&&i<max&&r.test(x))})).filter(x=>x.items.length);
 return{n:Math.max(1,10-minus.reduce((s,x)=>s+x.w,0)),minus}}
export const POD=4; // Bis zu dieser Note eher weglassen
