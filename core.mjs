export const SAMPLE_SITES=['Alpine Meadow','River Bend','North Orchard','Coastal Dune','Spring Garden','Cedar Hollow'];
export const WEEK_MIN=1,WEEK_MAX=53;
export function makeSample(){
  const sites=SAMPLE_SITES,years=[2025,2026],rows=[];
  for(let k=0;k<sites.length;k++)for(const year of years){
    const peak=18+k*2+(year===2026?1:0);
    for(let week=12;week<=32;week++){
      const bloom=Math.max(0,Math.round((91-k*4)*Math.exp(-((week-peak)**2)/(2*(2.6+k*.13)**2))));
      rows.push({site:sites[k],year,week,bloom});
    }
  }
  return rows;
}
export function parseCSV(text){
  if(typeof text!=='string'||text.length>300000)throw Error('File exceeds 300 KB.');
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(lines.shift()?.trim()!=='site,year,week,bloom')throw Error('Expected header: site,year,week,bloom');
  if(!lines.length||lines.length>2000)throw Error('Use 1–2000 data rows.');
  const seen=new Set(),out=[];
  for(let i=0;i<lines.length;i++){
    const cells=lines[i].split(',').map(x=>x.trim());
    if(cells.length!==4)throw Error('Invalid field count on row '+(i+2));
    const [site,y,w,b]=cells,year=Number(y),week=Number(w),bloom=Number(b);
    if(!/^[A-Za-z0-9][A-Za-z0-9 -]{0,39}$/.test(site)||!/^\d{4}$/.test(y)||year<1900||year>2100||!/^\d{1,2}$/.test(w)||week<1||week>53||!/^\d{1,3}(\.\d{1,2})?$/.test(b)||!Number.isFinite(bloom)||bloom<0||bloom>100)throw Error('Invalid values on row '+(i+2));
    const key=[site,year,week].join('|');if(seen.has(key))throw Error('Duplicate site/year/week on row '+(i+2));seen.add(key);out.push({site,year,week,bloom});
  }
  return out;
}
export function getSeries(rows,site,year){return rows.filter(r=>r.site===site&&r.year===Number(year)).sort((a,b)=>a.week-b.week)}
export function summarize(series,threshold=30){
  if(!series.length)return {count:0,peak:null,first:null,mean:null};
  const sorted=[...series].sort((a,b)=>a.week-b.week);
  const peak=sorted.reduce((p,r)=>r.bloom>p.bloom?r:p);
  return {count:sorted.length,peak,first:sorted.find(r=>r.bloom>=threshold)??null,mean:sorted.reduce((s,r)=>s+r.bloom,0)/sorted.length};
}
export function serialize(rows){return 'site,year,week,bloom\n'+rows.map(r=>[r.site,r.year,r.week,r.bloom].join(',')).join('\n')+'\n'}
export function compare(rows,site,a,b,threshold){const first=summarize(getSeries(rows,site,a),threshold),second=summarize(getSeries(rows,site,b),threshold);return {first,second,shift:first.peak&&second.peak?second.peak.week-first.peak.week:null}}
