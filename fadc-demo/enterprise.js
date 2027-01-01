'use strict';
(() => {
 const body=document.body, toggle=document.querySelector('#nav-toggle'), mq=matchMedia('(max-width:850px)');
 const sync=()=>toggle.setAttribute('aria-expanded',String(mq.matches?body.classList.contains('nav-mobile-open'):!body.classList.contains('nav-compact')));
 toggle.addEventListener('click',()=>{body.classList.toggle(mq.matches?'nav-mobile-open':'nav-compact');sync()});
 mq.addEventListener('change',()=>{body.classList.remove('nav-mobile-open');sync()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('nav-mobile-open')){body.classList.remove('nav-mobile-open');sync();toggle.focus()}});
 document.querySelectorAll('#app-nav a').forEach(link=>link.addEventListener('click',()=>{body.classList.remove('nav-mobile-open');sync()}));
 sync();
 const reset=document.querySelector('#reset-display'); if(reset)reset.addEventListener('click',()=>{body.classList.remove('nav-compact','nav-mobile-open');sync()});
 const domain=document.querySelector('#domain-filter');if(domain){const d=new URLSearchParams(location.search).get('domain');if([...domain.options].some(o=>o.value===d)){domain.value=d;domain.dispatchEvent(new Event('change'))}}
 const routes={'#architecture':'cloud','#evidence':'evidence','#scenarios':'ai'};const active=routes[location.hash]||(new URLSearchParams(location.search).get('domain')==='assurance'?'security':null);if(active){document.querySelectorAll('#app-nav a').forEach(a=>a.removeAttribute('aria-current'));document.querySelector('[data-route="'+active+'"]')?.setAttribute('aria-current','page')}
 const data=window.fadcDaily;if(!data)return;
 const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
 const svg=document.querySelector('#trend-svg'), select=document.querySelector('#trend-day'), total=document.querySelector('#trend-total'), label=document.querySelector('#trend-dates'), value=document.querySelector('#trend-value');
 const ns='http://www.w3.org/2000/svg';
 function el(name,attrs,text){const n=document.createElementNS(ns,name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;svg.append(n);return n}
 let subset=[];
 function render(n){
 subset=data.slice(-n);total.textContent=money(subset.reduce((s,r)=>s+r.cents,0));label.textContent=subset[0].date+' – '+subset.at(-1).date;svg.replaceChildren();select.replaceChildren();
 const x=i=>44+i*(594/(subset.length-1)), y=c=>201-c/8000*175;
 for(const c of [0,2000,4000,6000,8000]){el('line',{x1:44,y1:y(c),x2:638,y2:y(c),class:'chart-grid'});el('text',{x:0,y:y(c)+4,class:'chart-label'},'$'+c/100)}
 const points=subset.map((r,i)=>x(i)+','+y(r.cents)).join(' ');
 el('polygon',{points:'44,201 '+points+' 638,201',class:'chart-area'});el('polyline',{points,class:'chart-line'});
 for(const i of [0,Math.floor((subset.length-1)/2),subset.length-1])el('text',{x:x(i),y:224,'text-anchor':i===0?'start':i===subset.length-1?'end':'middle',class:'chart-label'},subset[i].date.slice(5));
 subset.forEach((r,i)=>{const o=document.createElement('option');o.value=i;o.textContent=r.date;select.append(o)});
 select.value=String(subset.length-1);inspect();document.querySelectorAll('[data-days]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.days)===n)));
 }
 function inspect(){const i=Number(select.value),r=subset[i];if(!r)return;value.textContent=money(r.cents);svg.querySelector('.chart-point')?.remove();el('circle',{cx:44+i*594/(subset.length-1),cy:201-r.cents/8000*175,r:5,class:'chart-point'})}
 select.addEventListener('change',inspect);document.querySelectorAll('[data-days]').forEach(b=>b.addEventListener('click',()=>render(Number(b.dataset.days))));render(14);
 const allocation={all:['$387.00','Total allocated'],checkout:['$172.75','checkout-api · 44.6%'],orders:['$126.54','orders-worker · 32.7%'],inventory:['$87.71','inventory-api · 22.7%']};
 document.querySelectorAll('[data-workload]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.workload;document.querySelectorAll('[data-workload]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelector('#allocation-ring').dataset.selected=k;document.querySelector('#allocation-value').textContent=allocation[k][0];document.querySelector('#allocation-label').textContent=allocation[k][1];document.querySelector('#allocation-ring').setAttribute('aria-label',allocation[k].join(' '))}));
})();
