/* Home Flex scoped neumorphic More-Info and Browser Mod dialogs, v1.0.1 */
(() => {
 const KEY="__homeFlexNeumorphicDialogsV1";
 if(window[KEY]) return;
 window[KEY]=true;
 const ATTR="data-hf-neu", shell="\n:host([data-hf-neu]) {\n color-scheme: light !important;\n --ha-dialog-surface-background:#e9edf1 !important;\n --ha-bottom-sheet-surface-background:#e9edf1 !important;\n --ha-bottom-sheet-border-radius:28px !important;\n --ha-dialog-border-radius:28px !important;\n --popup-background-color:#e9edf1 !important;\n --popup-border-radius:28px !important;\n --dialog-box-shadow:-8px -8px 20px rgba(255,255,255,.76),10px 10px 24px rgba(113,127,139,.36) !important;\n --ha-dialog-scrim-backdrop-filter:blur(2px);\n --mdc-dialog-scrim-color:rgba(34,45,49,.30);\n --primary-text-color:#3d4d48 !important;\n --secondary-text-color:#6f7c78 !important;\n --primary-color:#566c66 !important;\n --accent-color:#6c8c80 !important;\n --ha-color-text-primary:#3d4d48 !important;\n --ha-color-text-secondary:#6f7c78 !important;\n --card-background-color:#e9edf1 !important;\n --ha-card-background:#e9edf1 !important;\n --mdc-theme-surface:#e9edf1 !important;\n --mdc-theme-on-surface:#3d4d48 !important;\n --wa-color-surface-raised:#e9edf1 !important;\n --wa-color-text-normal:#3d4d48 !important;\n --wa-color-text-quiet:#6f7c78 !important;\n color:#3d4d48;\n}\n:host([data-hf-neu]) .content-wrapper,\n:host([data-hf-neu]) .content { background:#e9edf1 !important; color:#3d4d48 !important; }\n:host([data-hf-neu]) .title .main { color:#3d4d48 !important; font-weight:650; letter-spacing:.01em; }\n:host([data-hf-neu]) .title .breadcrumb { color:#6f7c78 !important; }\n:host([data-hf-neu]) ha-icon-button[slot=\"headerNavigationIcon\"],\n:host([data-hf-neu]) ha-icon-button[slot=\"headerActionItems\"],\n:host([data-hf-neu]) ha-icon-button-prev[slot=\"headerNavigationIcon\"] {\n background:#e9edf1 !important;\n color:#566c66 !important;\n border-radius:50% !important;\n box-shadow:-3px -3px 7px rgba(255,255,255,.9),3px 3px 7px #c6cbd1;\n}\n:host([data-hf-neu]) ha-icon-button[slot=\"headerNavigationIcon\"]:active,\n:host([data-hf-neu]) ha-icon-button[slot=\"headerActionItems\"]:active,\n:host([data-hf-neu]) ha-icon-button-prev[slot=\"headerNavigationIcon\"]:active {\n box-shadow:inset 2px 2px 5px #c6cbd1,inset -2px -2px 5px #ffffff;\n}\n\n:host([data-hf-neu]) ha-adaptive-dialog,\n:host([data-hf-neu]) ha-dialog,\n:host([data-hf-neu]) ha-bottom-sheet {\n --ha-dialog-surface-background:#e9edf1 !important;\n --ha-dialog-border-radius:28px !important;\n --dialog-box-shadow:-8px -8px 20px rgba(255,255,255,.76),10px 10px 24px rgba(113,127,139,.36) !important;\n --ha-bottom-sheet-surface-background:#e9edf1 !important;\n --ha-bottom-sheet-border-radius:28px !important;\n --primary-text-color:#3d4d48 !important;\n --secondary-text-color:#6f7c78 !important;\n --card-background-color:#e9edf1 !important;\n}\n", history="\n:host([data-hf-neu]) {\n --primary-text-color:#3d4d48 !important;\n --secondary-text-color:#6f7c78 !important;\n --primary-color:#566c66 !important;\n --card-background-color:#e9edf1 !important;\n color:#3d4d48;\n}\n:host([data-hf-neu]) .header { color:#3d4d48; padding-bottom:8px; }\n:host([data-hf-neu]) .header a { color:#547c90 !important; font-weight:550; }\n:host([data-hf-neu]) state-history-charts,\n:host([data-hf-neu]) statistics-chart {\n box-sizing:border-box;\n width:calc(100% - 40px) !important;\n margin:8px 20px 16px !important;\n padding:18px 12px 14px !important;\n background:#e9edf1 !important;\n border:1px solid rgba(255,255,255,.55);\n border-radius:20px;\n box-shadow:inset 4px 4px 9px #c7cdd3,inset -4px -4px 9px #ffffff;\n}\n@media(max-width:550px) {\n :host([data-hf-neu]) state-history-charts,\n :host([data-hf-neu]) statistics-chart {\n  width:calc(100% - 20px) !important;\n  margin-inline:10px !important;\n  padding-inline:8px !important;\n }\n}\n", logbook="\n:host([data-hf-neu]) {\n --card-background-color:#e9edf1 !important;\n --primary-text-color:#3d4d48 !important;\n --secondary-text-color:#6f7c78 !important;\n}\n";
 function apply(el,id,css,enabled) {
  if(!el) return;
  const shadow=el.shadowRoot;
  if(shadow && !shadow.getElementById(id)){
   const style=document.createElement("style");
   style.id=id;
   style.textContent=css;
   shadow.appendChild(style);
  }
  el.toggleAttribute(ATTR,enabled);
 }
 function nested(dialog,enabled){
  if(!dialog.shadowRoot) return;
  const roots=[dialog.shadowRoot], seen=new Set();
  for(let i=0;i<roots.length&&i<28;i++){
   const root=roots[i];
   if(seen.has(root)) continue;
   seen.add(root);
   for(const el of root.querySelectorAll("ha-more-info-history-and-logbook,ha-more-info-info,ha-more-info-history,ha-more-info-logbook,more-info-content")){
    if(el.localName==="ha-more-info-history")apply(el,"hf-neu-history",history,enabled);
    if(el.localName==="ha-more-info-logbook")apply(el,"hf-neu-logbook",logbook,enabled);
    if(el.shadowRoot && !seen.has(el.shadowRoot)) roots.push(el.shadowRoot);
   }
  }
 }
 function dialogs(){
  const roots=[document],done=new Set(),result=new Set();
  const selectors="home-assistant,home-assistant-main,home-assistant-dialog,ha-dialog-manager,ha-panel-lovelace,ha-more-info-dialog,browser-mod-popup";
  for(let i=0;i<roots.length&&i<24;i++){
   const root=roots[i];
   if(done.has(root))continue;
   done.add(root);
   for(const el of root.querySelectorAll(selectors)){
    if(el.localName==="ha-more-info-dialog"||el.localName.startsWith("browser-mod-popup"))result.add(el);
    if(el.shadowRoot&&roots.length<28)roots.push(el.shadowRoot);
   }
   for(const el of root.children||[])if(el.localName?.startsWith("browser-mod-popup"))result.add(el);
  }
  return result;
 }
 function sync(){
  const path=location.pathname;
  const enabled=path==="/dashboard-home-flex"||path.startsWith("/dashboard-home-flex/");
  for(const el of dialogs()){
   apply(el,"hf-neu-shell",shell,enabled);
   if(el.localName==="ha-more-info-dialog") nested(el,enabled);
  }
 }
 window.addEventListener("location-changed",sync);
 window.addEventListener("popstate",sync);
 window.addEventListener("hashchange",sync);
 if(window.browser_mod?.addEventListener)window.browser_mod.addEventListener("browser-mod-popup-opened",sync);
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",sync,{once:true});
 else sync();
 setInterval(sync,1200);
})();
