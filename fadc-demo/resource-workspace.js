"use strict";
// Values from the existing synthetic-v1 spike-scenario FinOps and operations reports;
// metadata is from the deterministic synthetic sample, not an AWS account.
const RESOURCES = Object.freeze([
  Object.freeze({id:"checkout-api",service:"Amazon EC2",namespace:"commerce",status:"Review",cost:17275,saving:20511,cpu:800,cpuTarget:500,mem:1024,memTarget:704,signal:"compute cost",chart:"checkout"}),
  Object.freeze({id:"orders-worker",service:"Amazon EC2",namespace:"commerce",status:"Review",cost:12654,saving:12132,cpu:1000,cpuTarget:750,mem:1536,memTarget:1088,signal:"compute cost",chart:"orders"}),
  Object.freeze({id:"inventory-api",service:"Amazon EC2",namespace:"inventory",status:"Hold",cost:8771,saving:0,cpu:700,cpuTarget:700,mem:1024,memTarget:1024,signal:"CPU utilization, memory utilization, error rate, latency",chart:"inventory"})
]);
const TOTAL = RESOURCES.reduce((sum,r)=>sum+r.cost,0);
const money = n=>"$"+(n/100).toFixed(2);
const share = row=>100*row.cost/TOTAL;
function filterResources(filters={}){
  const q=(filters.search||"").trim().toLowerCase();
  return RESOURCES.filter(r=>(!q||r.id.toLowerCase().includes(q))&&(!filters.service||r.service===filters.service)&&(!filters.namespace||r.namespace===filters.namespace)&&(!filters.status||r.status===filters.status));
}
function summarize(rows){
  return rows.reduce((s,r)=>({count:s.count+1,cost:s.cost+r.cost,saving:s.saving+r.saving,holds:s.holds+(r.status==="Hold"?1:0)}),{count:0,cost:0,saving:0,holds:0});
}
function recommendation(row){
  const hold=row.status==="Hold";
  return hold?{
    finops:"No conditional savings while the health hold remains active.",
    devops:"Investigate errors and latency against the service SLO before reviewing capacity.",
    explanation:"Health guardrail is active. Do not propose resource reductions. The recorded spike involves CPU, memory, error rate and latency.",
    next:"Investigate the application regression, verify service SLO recovery, then reassess capacity."
  }:{
    finops:"Saving estimate requires feasible node consolidation and validation of cost commitments.",
    devops:"Validate pod placement, node consolidation and cost commitments before considering any change.",
    explanation:"The sample indicates a cost-driven review. Proposed capacity changes require feasibility analysis and owner approval.",
    next:"Validate placement, node consolidation and cost commitments; obtain owner approval before remediation."
  };
}
function mount(doc){
  const el=id=>doc.getElementById(id);
  const text=(id,value)=>{el(id).textContent=value;};
  const filters={search:el("search"),service:el("service"),namespace:el("namespace"),status:el("status")};
  let selected=RESOURCES[0].id;
  function renderDetail(row){
    el("detail").hidden=!row;
    if(!row)return;
    text("selected-name",row.id);
    text("selected-status",row.status);
    el("selected-status").className="pill "+row.status.toLowerCase();
    text("cost-share",share(row).toFixed(1)+"%");
    el("cost-ring").setAttribute("aria-label",share(row).toFixed(1)+"% of full sample weekly cost");
    el("cost-ring").className="ring share-"+row.chart;
    text("weekly-cost",money(row.cost));
    text("monthly-saving",money(row.saving));
    text("cpu-value",row.cpu+" → "+row.cpuTarget);el("cpu-meter").max=row.cpu;el("cpu-meter").value=row.cpuTarget;
    text("mem-value",row.mem+" → "+row.memTarget);el("mem-meter").max=row.mem;el("mem-meter").value=row.memTarget;
    text("cloud-service",row.service);text("cloud-namespace",row.namespace);
    const rec=recommendation(row);
    text("finops-note",rec.finops);text("devops-note",rec.devops);text("ai-explanation",rec.explanation);text("ai-next",rec.next);
    text("ai-signal","Recorded anomaly driver: "+row.signal+".");
  }
  function press(row,button){
    selected=row.id;
    el("resources").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    renderDetail(row);
  }
  function render(){
    const rows=filterResources(Object.fromEntries(Object.entries(filters).map(([k,v])=>[k,v.value])));
    const summary=summarize(rows);
    text("visible-count",summary.count);text("visible-cost",money(summary.cost));text("visible-savings",money(summary.saving));text("visible-holds",summary.holds);
    text("result-count",summary.count+" "+(summary.count===1?"workload":"workloads")+" found");
    if(!rows.some(r=>r.id===selected))selected=rows[0]?.id||null;
    const container=el("resources");
    container.replaceChildren();
    for(const row of rows){
      const button=doc.createElement("button");button.type="button";button.className="resource-card";
      button.setAttribute("aria-pressed",String(row.id===selected));
      button.setAttribute("aria-controls","detail");
      const name=doc.createElement("strong");name.textContent=row.id;
      const detail=doc.createElement("span");detail.className="minor";detail.textContent=row.namespace+" · "+money(row.cost)+" weekly";
      const badge=doc.createElement("span");badge.className="pill "+row.status.toLowerCase();badge.textContent=row.status;
      button.append(name,detail,badge);button.addEventListener("click",()=>press(row,button));container.append(button);
    }
    el("empty").hidden=rows.length!==0;
    renderDetail(rows.find(r=>r.id===selected));
  }
  filters.search.addEventListener("input",render);
  for(const e of [filters.service,filters.namespace,filters.status])e.addEventListener("change",render);
  el("reset").addEventListener("click",()=>{for(const f of Object.values(filters))f.value="";selected=RESOURCES[0].id;render();});
  render();
}
if(typeof module!=="undefined"&&module.exports)module.exports={RESOURCES,TOTAL,money,share,filterResources,summarize,recommendation,mount};
if(typeof document!=="undefined")mount(document);
