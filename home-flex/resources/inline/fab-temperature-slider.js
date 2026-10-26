
class FabTemperatureSlider extends HTMLElement {
  setConfig(config) {
    if (!config.entity) throw new Error("Thermostat fehlt");
    this.config=config;
    this.toggleAttribute("compact",Boolean(config.compact));
    if (!this.shadowRoot) this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; box-sizing:border-box; width:calc(100% - 8px); max-width:100%; margin:12px auto; color:#293746; font-family:var(--primary-font-family,Roboto,sans-serif); }
        *, *::before, *::after { box-sizing:border-box; }
        ha-card { display:block; width:100%; max-width:100%; background:transparent; border:0; box-shadow:none; padding:10px 10px 14px; }
        .heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px; font-size:14px; }
        .value { font-size:22px; font-weight:600; font-variant-numeric:tabular-nums; }
        .rail { padding:0 12px; }
        input { appearance:none; -webkit-appearance:none; display:block; width:100%; height:12px; margin:0; border:0; border-radius:20px; background:#e9edf1; box-shadow:inset 3px 3px 5px #c6cbd1,inset -3px -3px 5px #fff; cursor:pointer; touch-action:pan-y; }
        input::-webkit-slider-thumb { appearance:none; -webkit-appearance:none; width:30px; height:30px; border-radius:50%; border:1px solid rgba(255,255,255,.8); background:#e9edf1; box-shadow:-3px -3px 6px #fff,3px 3px 6px #b9c3cd; }
        input::-moz-range-thumb { width:28px; height:28px; border-radius:50%; border:1px solid rgba(255,255,255,.8); background:#e9edf1; box-shadow:-3px -3px 6px #fff,3px 3px 6px #b9c3cd; }
        input:focus-visible { outline:2px solid #7892a3; outline-offset:10px; }
        input:disabled { opacity:.45; cursor:default; }
        .scale { display:flex; justify-content:space-between; margin-top:15px; font-size:11px; color:#687887; }
        
        :host([compact]) { position:absolute; top:92px; left:10px; right:10px; width:auto; height:54px; margin:0; z-index:4; }
        :host([compact]) ha-card { padding:0; }
        :host([compact]) .heading { position:absolute; top:0; left:0; right:0; justify-content:center; margin:0; height:14px; }
        :host([compact]) .heading > span:first-child { display:none; }
        :host([compact]) .value { font-size:12px; line-height:14px; }
        :host([compact]) .rail { position:absolute; top:30px; left:0; right:0; padding:0 9px; }
        :host([compact]) input { height:7px; }
        :host([compact]) input::-webkit-slider-thumb { width:18px; height:18px; }
        :host([compact]) input::-moz-range-thumb { width:16px; height:16px; }
        :host([compact]) .scale { position:absolute; top:44px; left:0; right:0; display:flex; margin:0; font-size:8px; line-height:10px; }
        :host([compact]) .message { display:none; }
        .message:empty { display:none; }
        .message { min-height:14px; margin:8px 0 0; text-align:center; color:#687887; font-size:11px; }
      </style>
      <ha-card>
        <div class="heading"><span>Solltemperatur</span><span class="value"></span></div>
        <div class="rail"><input type="range" step="0.5" aria-label="Solltemperatur in Grad Celsius"></div>
        <div class="scale"><span class="min"></span><span class="max"></span></div>
        <div class="message" role="status"></div>
      </ha-card>`;
    this.range=this.shadowRoot.querySelector("input");
    this.valueLabel=this.shadowRoot.querySelector(".value");
    this.message=this.shadowRoot.querySelector(".message");
    ["pointerdown","pointermove","touchstart","touchmove"].forEach(type=>this.range.addEventListener(type,e=>e.stopPropagation(),{passive:true}));
    this.range.addEventListener("input", e=>{e.stopPropagation();this.dragging=true;this.paint();});
    this.range.addEventListener("change", async e=>{
      e.stopPropagation();
      const value=Math.round(Number(this.range.value)*2)/2;
      this.dragging=false;
      if(this.blocked || !this._hass) return;
      this.pending=value; this.paint();
      try {
        await this._hass.callService("climate","set_temperature",{entity_id:this.config.entity,temperature:value});
      } catch(error) {
        this.message.textContent="Temperatur konnte nicht geändert werden";
      } finally {this.pending=null;this.refresh();}
    });
    this.range.addEventListener("pointercancel",()=>{this.dragging=false;this.refresh();});
    if(this._hass)this.refresh();
  }
  set hass(hass) {this._hass=hass;this.refresh();}
  format(n) {return Number(n).toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+" °C";}
  paint() { this.valueLabel.textContent=this.format(this.range.value); this.range.setAttribute("aria-valuetext",this.valueLabel.textContent); }
  refresh() {
    if(!this.range||!this._hass)return;
    const state=this._hass.states[this.config.entity];
    const window=this.config.window_entity && this._hass.states[this.config.window_entity];
    this.blocked=!state || ["unavailable","unknown"].includes(state.state) || (this.config.window_entity && window?.state!=="off");
    this.range.disabled=Boolean(this.blocked);
    const min=Number(state?.attributes.min_temp ?? 5),max=Math.min(25,Number(state?.attributes.max_temp ?? 25));
    this.range.min=min; this.range.max=max; this.range.step="0.5";
    this.shadowRoot.querySelector(".min").textContent=this.format(min);
    this.shadowRoot.querySelector(".max").textContent=this.format(max);
    if(!this.dragging && this.pending==null) {
      const target=state?.attributes.temperature;
      this.range.value=Math.max(min,Math.min(max,Math.round(Number(target??19)*2)/2));
      this.paint();
      if(target==null) this.valueLabel.textContent="Aus";
    }
    this.message.textContent=this.blocked ? (window?.state==="on" ? "Fenster offen – Heizung gesperrt" : "Derzeit nicht verfügbar") : "";
  }
  getCardSize(){return 2;}
}
if(!customElements.get("fab-temperature-slider"))customElements.define("fab-temperature-slider",FabTemperatureSlider);
