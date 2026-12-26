const get = id => document.getElementById(id)
function theme(light) {
  document.documentElement.classList.toggle('light',light)
  get('theme').textContent = light ? '☾' : '☼'
  get('theme').setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode')
}
try { theme(localStorage.mode==='light') } catch {}
get('theme').onclick=()=>{
  const light=!document.documentElement.classList.contains('light')
  theme(light)
  try {localStorage.mode=light?'light':'dark'} catch {}
}
function clock(){
  get('clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
}
clock()
setInterval(clock,10000)

const layers=[
 ['Terraform','Terraform defines a monthly AWS budget.','M-32 -23l18 9V6l-18 -9ZM-9 -12l18 9v20l-18 -9ZM14 -3l18 -9V8L14 17ZM-9 13l18 9v13l-18 -9Z'],
 ['AWS Budgets','AWS Budgets compares spend to the limit.','M-26 16V0h9v16ZM-5 16V-13h9v29ZM16 16V-26h9v42Z'],
 ['Email','Threshold alerts go to the configured inbox.','M-32 -18h64v36h-64ZM-32 -18L0 5l32 -23']
]
let selected=0
get('layers').innerHTML=layers.map(([name,desc,path],i)=>{
  const left=i===1, x=left?-172:172
  return `<g role="button" tabindex="0" aria-label="${name}" class="layer" transform="translate(266 ${304-i*106})">
  <use href="#block"/><path d="${path}" stroke="currentColor" fill="none" stroke-width="3" stroke-linejoin="round"/>
  <path d="M${left?-99:99} -25l${left?-34:34} -25H${x}" fill="none" stroke="currentColor"/>
  <circle cx="${x}" cy="-50" r="3" fill="currentColor"/><text x="${x}" y="-62" text-anchor="middle">${name}</text></g>`
}).join('')
function select(i){
  selected=i
  document.querySelectorAll('.layer').forEach((el,j)=>{
    el.classList.toggle('active',i===j)
    el.setAttribute('aria-pressed',i===j)
  })
  get('step').textContent='0'+(i+1)+' / 03'
  get('explain').textContent=layers[i][1]
}
document.querySelectorAll('.layer').forEach((el,i)=>{
  el.onclick=()=>select(i)
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(i)}}
})
get('next').onclick=()=>select((selected+1)%3)
select(0)

const user='amol-saraf-2076'
const projects=[
 ['Kubernetes deployment platform','kubernetes-deployment-platform','Kubernetes · Helm · Argo CD','Break a readiness probe, check which pods still serve traffic and recover the dashboard with Helm.',51934881595,'Release drill / kind'],
 ['AWS cost optimization','aws-cost-optimization-toolkit','AWS · Lambda · Python','Compare two weeks of spend and separate new charges from changes in existing services.',51934664055,'Weekly spend / USD'],
 ['AI incident analyzer','ai-incident-analyzer','Amazon Bedrock · Python','Turn five-minute metrics into a shift handover. Local rules set priority before optional Claude analysis.',51934662255,'API errors / 5 min'],
 ['DevSecOps pipeline','devsecops-pipeline','Docker · Trivy · Terraform','Check canary metrics, scan the image and generate a CycloneDX software bill of materials before promotion.',51934880364,'Canary gate / three windows']
]
get('projects').innerHTML=projects.map(([name,slug,tech,summary,run,label],i)=>{
  const url='https://github.com/'+user+'/'+slug
  return `<article><button class="screen" data-id="${i}" aria-label="Preview ${name}">${label} ↗<img src="lab${i}.svg" alt="Sample ${label} visualization"></button>
  <div class="tag">${tech}</div><h3>${name}</h3><p>${summary}</p>
  <div class="links"><button data-id="${i}">Try demo →</button><a href="${url}">GitHub ↗</a><a href="https://gitlab.com/${user}/${slug}">GitLab ↗</a><a href="${url}/actions/runs/${run}">CI run ↗</a>
  <a href="https://gitlab.com/${user}/${slug}/-/pipelines" aria-label="Latest GitLab CI for ${name}"><img loading="lazy" src="https://gitlab.com/${user}/${slug}/badges/main/pipeline.svg" alt="GitLab CI" height="18"></a></div></article>`
}).join('')
const dialog=document.querySelector('dialog')
get('close').onclick=()=>dialog.close()
function openLab(i){
  const [name,slug,, ,run]=projects[i]
  get('title').textContent=name
  const area=get('demo')
  if(!i){
    const steps=[
      ['Revision 1 · Two replicas ready. The service responds.','Inject bad probe'],
      ['Upgrade stalled · The new pod checks a missing path. Two old replicas remain available at the service check.','Roll back with Helm'],
      ['Recovery verified · The previous configuration is restored. Two replicas pass /ready and the service responds.','Reset drill']
    ]
    let step=0
    area.innerHTML='<p>Replay the recorded kind cluster test in three steps.</p><output></output><button class="primary"></button>'
    const action=area.querySelector('button')
    function render(){
      area.querySelector('output').textContent=steps[step][0]
      action.textContent=steps[step][1]
    }
    action.onclick=()=>{step=(step+1)%3;render()}
    render()
  } else {
    const [label,max,start,unit,info]=[
      [],
      ['Week two EC2 spend',220,136.5,'USD','Week one cost $87.50. Flag increases of $10 or more for review.'],
      ['Latest API error rate',8,4.8,'%','The previous window breached. Assume 1,000 requests and normal latency. Only the local priority rule runs here.'],
      ['Final window error rate',3,1,'%','The first two windows pass. The last has 1,000 requests and p95 latency of 320 ms. Errors must stay below 1%.']
    ][i]
    area.innerHTML=`<p>${info}</p><label>${label} · <b></b><input type="range" min="0" max="${max}" step="0.1" value="${start}"></label><output aria-live="polite"></output>`
    const slider=area.querySelector('input')
    slider.oninput=()=>{
      const v=Number(slider.value),d=v-87.5
      area.querySelector('b').textContent=v.toFixed(i===1?2:1)+' '+unit
      area.querySelector('output').textContent=i===1?
        (d>=10?'Review EC2':'Below review threshold')+' · '+(d<0?'−':'+')+'$'+Math.abs(d).toFixed(2)+' vs. week one':
        i===2?(v>=2?'Page · Two consecutive breaches':'Observe · Latest window healthy'):
        v>=1?'Hold · Error threshold reached':'Promote · All three windows pass'
    }
    slider.oninput()
  }
  area.insertAdjacentHTML('beforeend',`<p><a href="https://github.com/${user}/${slug}/actions/runs/${run}">View the test run ↗</a></p>`)
  dialog.showModal()
}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openLab(Number(b.dataset.id)))
