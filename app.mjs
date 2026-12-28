import {makeSample,parseCSV,getSeries,summarize,serialize} from './core.mjs';
const $=id=>document.getElementById(id);
let rows=makeSample(),source='sample',selectedWeek=null,loadVersion=0;
const controls=[$('site'),$('year-a'),$('year-b'),$('threshold')];
const site=()=>controls[0].value,yearA=()=>Number(controls[1].value),yearB=()=>Number(controls[2].value),threshold=()=>Number(controls[3].value);
function options(el,values,preferred){el.replaceChildren(...values.map(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;return o}));if(values.map(String).includes(String(preferred)))el.value=preferred}
function updateFields(reset=false){
  const sites=[...new Set(rows.map(r=>r.site))].sort(),prevSite=reset?sites[0]:site();
  options(controls[0],sites,prevSite);
  const years=[...new Set(rows.filter(r=>r.site===site()).map(r=>r.year))].sort((a,b)=>a-b);
  const a=reset?years[0]:yearA(),b=reset?years.at(-1):yearB();
  options(controls[1],years,years.includes(a)?a:years[0]);options(controls[2],years,years.includes(b)?b:years.at(-1));
}
const pct=v=>v==null?'—':Number(v.toFixed(2))+'%';
const week=w=>w==null?'—':'W'+String(w).padStart(2,'0');
function summary(a,b){
 const sa=summarize(a,threshold()),sb=summarize(b,threshold());
 $('peak-a').textContent=week(sa.peak?.week);$('peak-a-sub').textContent=sa.peak?pct(sa.peak.bloom)+' peak bloom':'No observations';
 $('peak-b').textContent=week(sb.peak?.week);$('peak-b-sub').textContent=sb.peak?pct(sb.peak.bloom)+' peak bloom':'No observations';
 let diff=sa.peak&&sb.peak?sb.peak.week-sa.peak.week:null;
 $('shift').textContent=diff==null?'—':diff>0?'+'+diff+' wk':diff+' wk';$('shift-sub').textContent=diff==null?'Missing a series':'Comparison − first year';
 $('onset').textContent=week(sb.first?.week);$('onset-sub').textContent=sb.first?pct(sb.first.bloom)+' · comparison year':'Not reached in observations';
 $('threshold-value').textContent=threshold()+'%';
}
const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},content=''){const e=document.createElementNS(NS,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(content)e.textContent=content;return e}
function chart(a,b){
 const svg=$('chart'),desc=$('chart-desc');svg.replaceChildren(desc);
 const all=[...a,...b],min=Math.min(...all.map(r=>r.week)),max=Math.max(...all.map(r=>r.week));
 if(!all.length){desc.textContent='No observations';svg.append(svgEl('text',{x:30,y:50},'No observations'));return}
 const left=45,right=618,top=20,bottom=232,x=w=>left+(w-min)/Math.max(1,max-min)*(right-left),y=v=>bottom-v/100*(bottom-top);
 for(let v=0;v<=100;v+=25){svg.append(svgEl('line',{x1:left,x2:right,y1:y(v),y2:y(v),stroke:'#dedbd0'}),svgEl('text',{x:left-8,y:y(v)+4,'text-anchor':'end',fill:'#687466','font-size':12},v+'%'))}
 for(let w=min;w<=max;w+=Math.max(1,Math.ceil((max-min+1)/7))){svg.append(svgEl('text',{x:x(w),y:bottom+23,'text-anchor':'middle',fill:'#687466','font-size':12},week(w)))}
 svg.append(svgEl('line',{x1:left,x2:right,y1:y(threshold()),y2:y(threshold()),stroke:'#b6a08d','stroke-dasharray':'5 5'}));
 for(const [series,color] of [[a,'#547b63'],[b,'#c14f58']]){
  let prev=null;
  for(const r of series){if(prev&&r.week===prev.week+1)svg.append(svgEl('line',{x1:x(prev.week),y1:y(prev.bloom),x2:x(r.week),y2:y(r.bloom),stroke:color,'stroke-width':3,'stroke-linecap':'round'}));svg.append(svgEl('circle',{cx:x(r.week),cy:y(r.bloom),r:3,fill:color,stroke:'#fffdf8','stroke-width':1}));prev=r}
 }
 desc.textContent=site()+': observed bloom percentages in '+yearA()+' and '+yearB()+'. Threshold '+threshold()+' percent. No interpolated missing observations.';
}
function weekGrid(a,b){
 const weeks=[...new Set([...a,...b].map(r=>r.week))].sort((x,y)=>x-y),container=$('week-grid');
 if(!weeks.includes(selectedWeek))selectedWeek=weeks[0]??null;
 const select=w=>{selectedWeek=w;for(const btn of container.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.week)===w));const va=a.find(r=>r.week===w),vb=b.find(r=>r.week===w);$('week-detail').textContent=week(w)+' · '+yearA()+': '+pct(va?.bloom)+' · '+yearB()+': '+pct(vb?.bloom)};
 container.replaceChildren(...weeks.map(w=>{const btn=document.createElement('button'),v=b.find(r=>r.week===w)?.bloom;btn.textContent=week(w);btn.dataset.week=w;btn.setAttribute('aria-label','Week '+w);btn.style.setProperty('--color',v==null?'#e6e6e0':`hsl(22 ${30+v*.25}% ${96-v*.24}%)`);btn.onclick=()=>select(w);return btn}));
 if(selectedWeek!==null)select(selectedWeek);else $('week-detail').textContent='No observed weeks.';
}
function selection(){return rows.filter(r=>r.site===site()&&(r.year===yearA()||r.year===yearB())).sort((a,b)=>a.year-b.year||a.week-b.week)}
function table(){
 const selected=selection();$('records').replaceChildren(...selected.map(r=>{const tr=document.createElement('tr');for(const v of [r.site,r.year,week(r.week),pct(r.bloom)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}return tr}));$('count').textContent=selected.length+' selected records · '+rows.length+' total in current dataset';$('export').disabled=!selected.length;
}
function render(){const a=getSeries(rows,site(),yearA()),b=getSeries(rows,site(),yearB());summary(a,b);chart(a,b);weekGrid(a,b);table()}
controls[0].onchange=()=>{updateFields();selectedWeek=null;render()};controls[1].onchange=controls[2].onchange=()=>{selectedWeek=null;render()};controls[3].oninput=render;
$('import').onchange=async e=>{const file=e.currentTarget.files[0];e.currentTarget.value='';if(!file)return;const token=++loadVersion;try{if(file.size>300000)throw Error('File exceeds 300 KB.');const parsed=parseCSV(await file.text());if(token!==loadVersion)return;rows=parsed;source='import';$('source-badge').textContent='LOCAL IMPORT · UNVERIFIED DATA';$('file-status').textContent='Imported '+parsed.length+' rows. Local only.';updateFields(true);selectedWeek=null;render()}catch(err){if(token===loadVersion)$('file-status').textContent='Import rejected: '+err.message+' Previous data preserved.'}};
$('reset').onclick=()=>{loadVersion++;rows=makeSample();source='sample';$('source-badge').textContent='SYNTHETIC EXAMPLE DATA';$('file-status').textContent='Restored the synthetic dataset.';controls[3].value=30;selectedWeek=null;updateFields(true);render()};
$('export').onclick=()=>{const blob=new Blob([serialize(selection())],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='petal-meridian-'+source+'-selection.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)};
updateFields(true);render();
