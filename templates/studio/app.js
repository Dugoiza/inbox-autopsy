const stage=document.querySelector("main");
let renderer,scene,returnFocus;
function useCanvas(){
  const old=el("crystal"),next=old.cloneNode(false);
  delete next.dataset.thread;delete next.dataset.material;
  old.replaceWith(next);
  renderer?.destroy();
  renderer=createFallback(next);next.dataset.engine="canvas2d";redraw();
}
function startStudio(){
  const canvas=el("crystal");
  const c=archive.coverage;
  el("archive").textContent=(DATA.anonymous?"Обезличено":c.source==="demo"?"Демо":c.complete?"":"Выборка")+((DATA.anonymous||c.source==="demo"||!c.complete)?" · ":"")+fmt(count)+" "+noun(count);
  el("privacy").hidden=!!DATA.anonymous;
  el("archive").onclick=()=>openDrawer("archive");
  const startYear=archive.months[0]?.year,endYear=archive.months.at(-1)?.year;
  const picker=el("date-picker");
  picker.hidden=startYear==null;
  picker.textContent=startYear===endYear?String(startYear):startYear+"–"+endYear;
  picker.onclick=()=>openDrawer("years");
  el("nearby").onclick=()=>openDrawer("neighbours",state.id);
  el("privacy").onclick=togglePrivacy;
  const field=el("search");
  field.onfocus=field.onclick=()=>{if(state.drawer?.mode!=="agent")openDrawer("agent",field.value)};
  el("finder").onclick=()=>field.focus();
  el("findings").querySelector("span").textContent=fmt(DATA.findings.length);
  el("findings").onclick=el("resume").onclick=()=>openDrawer("findings");
  el("help").onclick=()=>openDrawer("help");
  el("task").onclick=()=>openDrawer("task",[...state.selection]);
  el("fold").onclick=()=>pick(null,null);
  el("prev").onclick=()=>stepArchive(-1);
  el("next").onclick=()=>stepArchive(1);
  el("multi").onclick=()=>{
    state.multi=!state.multi;
    el("multi").setAttribute("aria-pressed",state.multi);
    el("selection-guide").hidden=!state.multi;
  };
  el("empty").onclick=()=>openDrawer("archive");
  buildFilters();
  el("edit-rocks").onclick=()=>Minerals.openEditor();
  document.addEventListener("mineralschange",()=>{
    sectionImage=null;
    buildFilters();
    if(state.id!=null&&!matches(state.id))filterBy(0);
    else refresh();
  });
  [...el("zoom").children].forEach((b,i)=>b.onclick=()=>zoom(i));
  if(navigator.platform.includes("Mac"))document.querySelector("kbd").textContent="⌘ K";
  bindInteraction();
  const initial=firstDiscovery();
  if(Number.isFinite(times[initial]))focusLetter(initial);
  else if(Number.isFinite(times[0]))focusLetter(0);
  else {el("empty").hidden=false;el("empty").textContent=count?"Дата неизвестна · "+count+" →":"В архиве пока нет писем";refresh()}
  if(state.cut){
    extraction=null;
    pull.x=pull.target=1;
    orbit.x=orbit.target=1;
  }
  const resize=new ResizeObserver(redraw);
  for(const node of [stage,el("story"),el("rest")])resize.observe(node);
  window.addEventListener("resize",redraw);
  document.addEventListener("visibilitychange",()=>{
    cancelAnimationFrame(frame);frame=previous=0;
    redraw();
  });
  renderer=createFallback(canvas);
  el("rock-preview").addEventListener("load",redraw,{once:true});
  canvas.dataset.engine="canvas2d";
  paint();
  performance.mark("archive-ready");
  requestAnimationFrame(()=>el("timeline").classList.add("ready"));
  const load=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>initQuartz(canvas)));
  if(el("mineral-textures"))load();
  else document.addEventListener("DOMContentLoaded",load,{once:true});
}
function refresh(){
  el("peek").hidden=true;hoverId=null;hoverSheet=null;
  if(!state.chosen){state.multi=false;el("multi").setAttribute("aria-pressed",false);el("selection-guide").hidden=true}
  if(state.cut)state.cut=makeCut();
  const p=el("privacy");
  p.setAttribute("aria-pressed",state.private);
  p.querySelector("span").textContent=state.private?"Показать личное":"Скрыть личное";
  p.title=p.textContent.trim();p.setAttribute("aria-label",p.title);
  [...el("filters").children].forEach((b,i)=>b.setAttribute("aria-pressed",state.filter===i));
  [...el("zoom").children].forEach((b,i)=>{b.setAttribute("aria-pressed",state.level===i);b.disabled=!layers.length});
  prepareSection();rebuildAxis();story();
  if(reduce.matches&&renderer){
    aim();for(const spring of springs)spring.step(0);
    paint();
  }else {
    el("light").setAttribute("aria-busy","true");
    redraw();
  }
}
function filterBy(i){
  if(i>5&&state.filter===i){Minerals.openEditor(modes[i]);return}
  if(state.filter===i){openDrawer(modes[i]);return}
  state.filter=i;
  let l=state.chosen;
  if(i&&(!l||preferred(l)==null))l=layers.find(row=>row.ids.some(id=>raw[16*id+12]===i))||layers.find(row=>preferred(row)!=null)||l;
  if(l&&state.periodMode)selectLayer(l);
  else if(l)pick(l);else refresh();
  if(i&&(!l||state.id==null)){
    if(i>5)Minerals.openEditor(modes[i]);
    else openDrawer(modes[i]);
  }
}
function openDrawer(mode,arg){
  if(!state.drawer)returnFocus=mode==="agent"?el("light"):document.activeElement;
  const searching=mode==="agent";
  el("findings").setAttribute("aria-expanded",mode==="findings");
  document.body.classList.toggle("search-open",searching);
  el("search").setAttribute("aria-expanded",searching);
  el("peek").hidden=true;hoverId=null;state.searchHits=null;state.previewId=null;
  if(!searching)el("search").value="";
  state.drawer={mode,arg};
  const desk=el("drawer");
  desk.dataset.mode=mode;
  desk.style.setProperty("--sheet",state.id==null?inks[0]:sheetColor(state.id));
  const point=state.id!=null&&scene?stratumPoint(scene,state.id):null;
  desk.style.transformOrigin="left "+(point?clamp((point.y+stage.offsetTop)/innerHeight,.05,.92)*100+"%":"50%");
  document.body.classList.toggle("drawer-open",!searching);
  el("drawer").inert=false;el("drawer").hidden=false;showDrawer(mode,arg);redraw();
}
function closeDrawer(){
  el("findings").setAttribute("aria-expanded","false");
  state.drawer=null;state.searchHits=null;state.previewId=null;
  el("search").value="";
  el("search").setAttribute("aria-expanded","false");el("search").oninput=el("search").onkeydown=null;
  const d=el("drawer");d.inert=true;
  document.body.classList.remove("drawer-open","search-open");
  (returnFocus?.isConnected?returnFocus:el("light")).focus({preventScroll:true});redraw();
}
function paint(){
  prepareSection();scene=compose();
  if(state.selection?.size===1&&!state.searchHits)scene.peer=state.link;
  try{renderer.draw(scene)}catch(e){
    if(el("crystal").dataset.engine==="canvas2d")throw e;
    console.warn(e);useCanvas();renderer.draw(scene);
  }
  layoutAxis(scene);drawLight(scene);
  const desk=el("drawer");
  const moving=[offsetLens,rangeLens,pull,withdraw,panel,lift].some(s=>s.x!==s.target||s.v);
  el("light").setAttribute("aria-busy",moving);
  if(!state.drawer&&panel.x===0){desk.hidden=true;desk.replaceChildren()}
  if(!desk.hidden){
    const search=state.drawer?.mode==="agent",k=search?1:clamp(panel.x);
    desk.style.opacity=String(clamp(k*1.8));
    desk.style.transform=search?"translateX(-50%)":k===1?"none":scene.small?
      "translate3d(0,"+((1-k)*70)+"px,0)":"translate3d("+((1-k)*36)+"px,0,0) scale("+(.968+.032*k)+")";
  }
}
function buildFilters(){
  const filters=el("filters");
  filters.replaceChildren();
  el("edit-rocks").hidden=state.private;
  names.forEach((name,i)=>{
    const b=document.createElement("button");b.dataset.vein=modes[i];
    b.toggleAttribute("data-original",Minerals.customName(i));
    b.hidden=!!i&&!Minerals.groups()[i-1].enabled;
    b.append(mineral(i),name);
    b.onclick=()=>filterBy(i);filters.append(b);
  });
}

function initFirstLook(){
  if(DATA.anonymous)return;
  const dialog=el("first-look");
  const ru=document.documentElement.lang.toLowerCase().startsWith("ru");
  const t=(r,e)=>ru?r:e;
  const presets=[
    ["money",t("Деньги","Money"),t("Счета, возвраты, задержки","Invoices, refunds, delays"),t("Найди счета, возвраты и возможные упущенные деньги. Отличай начисление от фактической оплаты.","Find invoices, refunds and possible missed money. Distinguish bills from actual payments.")],
    ["synchronicity",t("Люди","People"),t("Друзья, коллеги, забытые разговоры","Friends, colleagues, forgotten conversations"),t("Найди важные разговоры, которые продолжались в разных ветках. Не выдавай общую тему за подтверждённую связь.","Find important conversations that continued across different threads. Do not equate a shared topic with a verified link.")],
    ["knowledge",t("Проекты","Projects"),t("Решения и продолжения","Decisions and follow-ups"),t("Найди решения, обещания и продолжения проектов в разные годы.","Find decisions, commitments and follow-ups on projects across years.")],
    ["",t("Важное без ответа","Important and unanswered"),t("Просьбы, обещания, сроки","Requests, promises, due dates"),t("Найди важные просьбы и обязательства, у которых не видно продолжения. Укажи пределы проверенного архива.","Find important requests or commitments with no visible follow-up. State which archive and dates were checked.")],
    ["",t("Предложи варианты","Suggest a starting point"),t("Покажи до трёх направлений","Show up to three ideas"),t("Предложи до трёх интересных направлений, опираясь на доступный архив. Объясни, почему стоит начать с них, и отметь предположения.","Suggest up to three interesting lines of inquiry from the authorized archive. Explain why they matter and flag guesses.")]
  ];
  el("setup-kicker").textContent=t("Археология знаний","Inbox Autopsy");
  el("setup-title").textContent=t("Что вы хотите найти в почте?","What would you like to find in your email?");
  el("setup-intro").textContent=t("Выберите, с чего начать. Позже это можно изменить.","Choose a starting point. You can change it later.");
  el("setup-skip").textContent=t("Пропустить","Skip");
  el("setup-continue").textContent=t("Открыть архив","Open archive");
  el("setup-copy").textContent=t("Запрос для ИИ","Prompt for your AI");
  el("setup-copy-label").textContent=t("Скопируйте запрос агенту, который работает с вашим архивом.","Copy this prompt to the agent working with your archive.");
  const parts=Minerals.profile();
  const id0=(archive.letters?.[0]?.[0]||"").concat(String(times[0]||""),":",String(count));
  let key="inbox-autopsy:first-look:";
  for(let i=0,h=2166136261;i<id0.length;i++){h=Math.imul(h^id0.charCodeAt(i),16777619);if(i+1===id0.length)key+=(h>>>0).toString(16)}
  let seen=false;
  if(!DATA.showcase)try{seen=localStorage.getItem(key)==="1"}catch{}
  let active=-1;
  const buttons=presets.map((x,i)=>{
    const b=document.createElement("button"),strong=document.createElement("strong"),small=document.createElement("small");
    b.type="button";b.setAttribute("aria-pressed","false");
    strong.textContent=x[1];small.textContent=x[2];b.append(strong,small);el("setup-cards").append(b);
    b.onclick=()=>{
      active=i;buttons.forEach((v,j)=>v.setAttribute("aria-pressed",String(i===j)));el("setup-result").hidden=true;el("setup-copy").disabled=false;
      const hint=el("setup-suggestion");hint.hidden=i!==4;
      if(i===4){
        const themes=presets.slice(0,3).map(p=>({p,n:(DATA.findings||[]).filter(f=>f.vein===p[0]).length})).filter(v=>v.n).sort((a,b)=>b.n-a.n);
        hint.textContent=themes.length?t("В готовых находках уже есть: ","In the existing findings: ")+themes.map(v=>v.p[1]+" ("+v.n+")").join(", ")+".":t("Для первого поиска можно выбрать человека, старый проект или неоплаченный счёт.","For a first search, try a person, an old project or an unpaid invoice.");
      }
    };
    return b;
  });
  el("setup-copy").disabled=true;
  const remember=()=>{if(!DATA.showcase)try{localStorage.setItem(key,"1")}catch{}};
  el("setup-skip").onclick=()=>{remember();dialog.close()};
  dialog.addEventListener("cancel",remember);
  el("setup-continue").onclick=()=>{
    remember();dialog.close();
    if(active<0)return;
    const mode=modes.indexOf(presets[active][0]);
    if(mode>0&&state.filter!==mode)filterBy(mode);
    else if(mode<0)openDrawer("findings");
  };
  el("setup-copy").onclick=async()=>{
    if(active<0)return;
    const instruction=presets[active][3]+t(" Для каждой находки дай дату и ссылку на письмо, если она доступна."," For each finding give the date and a message link if available.");
    const box=el("setup-task");box.value=instruction;el("setup-result").hidden=false;box.focus();box.select();
    try{await navigator.clipboard.writeText(instruction)}catch{}
  };
  const again=document.createElement("button");
  again.type="button";again.className="dr-action";again.textContent=t("Выбрать направление","Choose what to look for");
  again.onclick=()=>{if(!state.private&&!dialog.open)dialog.showModal()};
  const observer=new MutationObserver(()=>{
    const drawer=el("drawer"),body=drawer.querySelector(".dr-body");
    if(drawer.dataset.mode==="help"&&body&&!body.contains(again)&&!state.private)body.append(again);
  });
  observer.observe(el("drawer"),{childList:true});
  if(!state.private&&!seen&&!parts?.request&&count>0&&!DATA.showcase&&archive.coverage.source!=="demo")dialog.showModal();
  else if(DATA.showcase&&new URLSearchParams(location.search).get("setup")==="1")dialog.showModal();
}
