function initStudioAppearance() {
  const button=el("appearance"),root=document.documentElement;
  const sync=()=>button.setAttribute("aria-pressed",root.dataset.appearance==="cream");
  sync();
  button.addEventListener("click",()=>{
    if(root.dataset.appearance==="cream")delete root.dataset.appearance;
    else root.dataset.appearance="cream";
    try {
      if(root.dataset.appearance==="cream")localStorage.setItem("inbox-autopsy-appearance","cream");
      else localStorage.removeItem("inbox-autopsy-appearance");
    } catch (_) {}
    sync();
    redraw();
  });
}
