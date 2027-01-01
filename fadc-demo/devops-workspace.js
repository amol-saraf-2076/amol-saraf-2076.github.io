"use strict";
function matches(entry, domain, status) {
  return (!domain || entry.dataset.domain === domain) &&
    (!status || entry.dataset.status === status);
}
function mount(root) {
  const domain=root.getElementById("domain-filter"), status=root.getElementById("status-filter");
  const entries=[...root.querySelectorAll("#evidence-list .evidence-card")];
  const summary=root.getElementById("filter-summary"), empty=root.getElementById("no-results");
  const reset=root.getElementById("reset-filter");
  const update=()=>{
    const visible=entries.filter(entry=>{
      const shown=matches(entry,domain.value,status.value);
      entry.hidden=!shown;
      return shown;
    });
    const passed=visible.filter(entry=>entry.dataset.status==="passed").length;
    const gates=visible.length-passed;
    summary.textContent=`${visible.length} evidence item${visible.length===1?"":"s"} · ${passed} recorded pass${passed===1?"":"es"} · ${gates} open gate${gates===1?"":"s"}`;
    empty.hidden=visible.length!==0;
  };
  domain.addEventListener("change",update);
  status.addEventListener("change",update);
  reset.addEventListener("click",()=>{domain.value="";status.value="";update();});
  update();
}
if(typeof module!=="undefined"&&module.exports)module.exports={matches,mount};
if(typeof document!=="undefined")mount(document);
