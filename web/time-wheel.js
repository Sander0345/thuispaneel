/* A 24-hour touch picker for Safari, Home Assistant Cast and keyboard users. */
const ROW = 44;
const copies = 3;
const pad = n => String(n).padStart(2, '0');
const mod = (n, count) => ((n % count) + count) % count;
const slots = [
  { count: 24, label: 'Uren', unit: 'uur' },
  { count: 60, label: 'Minuten', unit: 'minuten' },
];

export function normalTime(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? ''));
  if (!match || +match[1] > 23 || +match[2] > 59) return null;
  return pad(+match[1]) + ':' + pad(+match[2]);
}

const sheet = `
:host{display:block;width:min(100%,360px);margin-inline:auto;color:#f5f5f8;font-family:inherit;font-synthesis:none;}
:host([hidden]){display:none}
*{box-sizing:border-box}
.dial{--column:94px;--gutter:16px;position:relative;max-width:100%;margin:auto}
.head,.wheels{display:grid;grid-template-columns:minmax(0,var(--column)) var(--gutter) minmax(0,var(--column));justify-content:center}
.head{margin-bottom:4px;color:#acaebb;text-align:center;font-size:12px;line-height:20px;font-weight:500;letter-spacing:.015em}
.wheels{position:relative;isolation:isolate;align-items:center}
.wheels:before{content:"";position:absolute;z-index:-1;left:50%;top:44px;transform:translateX(-50%);width:min(100%,calc(var(--column) * 2 + var(--gutter) + 24px));height:44px;border-radius:12px;background:rgba(207,211,235,.10);box-shadow:inset 0 0 0 1px rgba(235,237,255,.075)}
.roller{position:relative;height:132px;width:100%;padding:0;margin:0;border:0;outline:0;overflow-y:auto;overflow-x:hidden;scroll-snap-type:y mandatory;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;touch-action:pan-y;cursor:ns-resize;border-radius:10px;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 26%,#000 74%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 26%,#000 74%,transparent 100%)}
.roller::-webkit-scrollbar{display:none}
.roller:focus-visible{outline:2px solid #fac992;outline-offset:-3px}
.roller:before,.roller:after{display:block;content:"";height:44px;pointer-events:none}
.value{height:44px;display:grid;place-items:center;scroll-snap-align:center;font-variant-numeric:tabular-nums;font-size:30px;font-weight:450;line-height:1;color:#999aa9;user-select:none;-webkit-user-select:none}
.value.active{color:#fbfbff;font-weight:570}
.colon{font-size:27px;font-weight:500;text-align:center;line-height:1;align-self:center;transform:translateY(-1px);color:#e9e9ee}
@media (max-width:390px){.dial{--column:82px;--gutter:13px}}
@media (prefers-reduced-motion:reduce){.roller{scroll-behavior:auto!important}}
@media (prefers-contrast:more){.value{color:#d4d5df}.wheels:before{box-shadow:inset 0 0 0 1px #8f91a1}}
`;

const HTMLElementBase = globalThis.HTMLElement ?? class {};
export class TimeWheel extends HTMLElementBase {
  static get observedAttributes() { return ['value']; }
  constructor() {
    super();
    this.attachShadow({ mode:'open' });
    this._time = '07:30';
    this._cols = [];
  }
  get value() { return this._time; }
  set value(value) {
    const next = normalTime(value);
    if (!next) return;
    if (this.getAttribute('value') !== next) this.setAttribute('value', next);
    else this._apply(next);
  }
  attributeChangedCallback(name, before, after) {
    if (name === 'value' && before !== after && !this._reflecting) {
      this._apply(normalTime(after) || '07:30');
    }
  }
  connectedCallback() {
    if (!this._cols.length) this._build();
    this._apply(normalTime(this.getAttribute('value')) || this._time);
    if ('ResizeObserver' in globalThis) {
      this._observer = new ResizeObserver(() => {
        for (const [k,col] of this._cols.entries()) {
          if (!col.ready && col.el.clientHeight) this._align(k);
        }
      });
      this._observer.observe(this);
    }
    cancelAnimationFrame(this._frame || 0);
    this._frame = requestAnimationFrame(() => {
      for (const [k,col] of this._cols.entries()) if (!col.ready) this._align(k);
    });
  }
  disconnectedCallback() {
    cancelAnimationFrame(this._frame || 0);
    this._observer?.disconnect();
    this._observer = null;
    this._cols.forEach(c => { clearTimeout(c.timer); c.ready = false; });
  }
  _build() {
    const wheels = slots.map(({count,label,unit},k) => {
      const nodes = Array.from({length:count * copies}, (_,i) =>
        '<span class="value" aria-hidden="true" data-i="' + i + '">' + pad(i % count) + '</span>').join('');
      return (k ? '<span aria-hidden="true" class="colon">:</span>' : '') +
        '<div class="roller" role="spinbutton" tabindex="0" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="'+ (count - 1) +'">'+nodes+'</div>';
    }).join('');
    this.shadowRoot.innerHTML = '<style>'+sheet+'</style><div class="dial"><div class="head" aria-hidden="true"><span>Uur</span><span></span><span>Minuut</span></div><div class="wheels">'+wheels+'</div></div>';
    [...this.shadowRoot.querySelectorAll('.roller')].forEach((el,k) => {
      const col = {el, count:slots[k].count, i:null, ready:false, digits:'', at:0};
      this._cols.push(col);
      // The TIME value tracks native scrolling, including iOS inertial scrolling.
      el.addEventListener('scroll', () => {
        if (!col.ready) return;
        this._read(k);
        clearTimeout(col.timer);
        col.timer = setTimeout(() => this._recenter(k), 220);
      },{passive:true});
      el.addEventListener('scrollend',() => this._recenter(k));
      el.addEventListener('click',ev => {
        const node = ev.target.closest('[data-i]');
        if (node) this._jump(k,Number(node.dataset.i) % col.count);
      });
      el.addEventListener('keydown',ev => this._key(ev,k));
    });
  }
  _apply(value) {
    this._time = value;
    for (let k=0;k<this._cols.length;k++) this._align(k);
  }
  _align(k) {
    const col=this._cols[k];
    if (!col.el.clientHeight) {col.ready=false;return;}
    const idx=col.count + Number(this._time.split(':')[k]);
    col.el.scrollTop=idx * ROW;
    col.ready=true;
    this._mark(k,idx);
  }
  _mark(k,idx) {
    const c=this._cols[k];
    if(c.i !== idx) {
      if(c.i!==null) c.el.children[c.i]?.classList.remove('active');
      c.el.children[idx]?.classList.add('active');
      c.i=idx;
    }
    const n=idx % c.count;
    c.el.setAttribute('aria-valuenow',String(n));
    c.el.setAttribute('aria-valuetext',pad(n)+' '+slots[k].unit);
  }
  _read(k) {
    const col=this._cols[k];
    const idx=Math.max(0,Math.min(col.count*copies-1,Math.round(col.el.scrollTop/ROW)));
    this._mark(k,idx);
    const parts=this._time.split(':');
    parts[k]=pad(idx % col.count);
    const value=parts.join(':');
    if(value===this._time)return;
    this._time=value;
    this._reflecting=true;
    try{this.setAttribute('value',value);}finally{this._reflecting=false;}
    this.dispatchEvent(new CustomEvent('tp-time-change',{detail:{value},bubbles:true,composed:true}));
  }
  _recenter(k) {
    const c=this._cols[k];
    if (!c.ready || !this.isConnected) return;
    const pos=c.el.scrollTop/ROW;
    if(Math.abs(pos-Math.round(pos)) > .025) return;
    if(pos < c.count || pos >= 2*c.count) {
      const idx=c.count+mod(Math.round(pos),c.count);
      c.el.scrollTop=idx*ROW;
      this._mark(k,idx);
    }
  }
  _jump(k,n) {
    const c=this._cols[k];
    if(!c.ready)this._align(k);
    c.el.scrollTop=(c.count + mod(n,c.count))*ROW;
    this._read(k);
  }
  _key(ev,k) {
    if (ev.altKey || ev.metaKey || ev.ctrlKey) return;
    const c=this._cols[k], current=Number(this._time.split(':')[k]);
    let target;
    if (ev.key==='ArrowLeft'||ev.key==='ArrowRight') {
      ev.preventDefault();this._cols[1-k].el.focus({preventScroll:true});return;
    } else if (['ArrowDown','ArrowUp','PageDown','PageUp'].includes(ev.key)) {
      target=current+({ArrowUp:1,ArrowDown:-1,PageUp:5,PageDown:-5})[ev.key];
    } else if (ev.key==='Home') target=0;
    else if (ev.key==='End') target=c.count-1;
    else if (/^\d$/.test(ev.key)) {
      const now=Date.now();
      let typed=now-c.at<1100&&c.digits.length===1 ? c.digits+ev.key:ev.key;
      if(Number(typed)>=c.count) typed=ev.key;
      c.at=now;c.digits=typed;target=Number(typed);
    } else return;
    ev.preventDefault();this._jump(k,target);
  }
}
if (globalThis.customElements && !customElements.get('tp-time-wheel')) customElements.define('tp-time-wheel',TimeWheel);
