export default `
/* Accessory controls, including self-contained Home Assistant/Cast styles. */
.t-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:stretch}
.tone-wheat{--t-accent:#ffd78e;--t-rgb:247,192,103}
.tone-honey{--t-accent:#ffcc96;--t-rgb:247,176,112}
.tone-ice{--t-accent:#91dce7;--t-rgb:118,196,211}
.tone-lilac{--t-accent:#c7b6ff;--t-rgb:172,147,233}
.tone-orchid{--t-accent:#d9b8f8;--t-rgb:190,149,224}
.tone-mint{--t-accent:#8fe8da;--t-rgb:100,204,186}
.t-card,.t-module,.t-sheet{--t-ink:#f2f4f8;--t-sub:#b5bfcc;--t-border:rgba(255,255,255,.115);color:var(--t-ink)}
.t-card{position:relative;display:flex;flex-direction:column;justify-content:center;isolation:isolate;min-width:0;min-height:117px;overflow:hidden;border:1px solid var(--t-border);border-radius:18px;background:#212630}
.t-card.is-lit{background:linear-gradient(112deg,rgba(var(--t-rgb),.119),rgba(var(--t-rgb),.047)),#24262b;border-color:rgba(var(--t-rgb),.24)}
.t-card.fan-tile{background:linear-gradient(112deg,rgba(var(--t-rgb),.14),rgba(var(--t-rgb),.025)),#18252b;border-color:rgba(var(--t-rgb),.32)}
.t-card.fan-tile.is-lit{background:linear-gradient(112deg,rgba(var(--t-rgb),.22),rgba(var(--t-rgb),.07)),#192b2e}
.t-card button,.t-sheet button,.t-mode,.t-media{font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.t-main{width:100%;flex:1;display:grid;grid-template-columns:auto minmax(0,1fr);align-content:center;align-items:center;gap:11px;min-height:66px;padding:13px 42px 4px 15px;border:0;background:transparent;text-align:left;touch-action:pan-y;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
.t-main[aria-disabled=true]{cursor:default}.t-main:hover:not(:disabled),.t-main:active:not(:disabled){filter:none;transform:none}.t-main:active .t-glyph{transform:scale(.94)}
.t-glyph,.t-sheet-art,.t-mini{display:inline-grid;place-items:center;flex:none;color:var(--t-accent)}
.t-glyph{width:43px;height:43px;border-radius:13px;background:rgba(var(--t-rgb),.095);transition:transform .12s}
.t-card.is-lit .t-glyph{background:rgba(var(--t-rgb),.18)}
.t-copy{display:grid;gap:3px;min-width:0}.t-copy strong{font-size:clamp(14px,1.35vw,18px);font-weight:600;letter-spacing:-.4px;line-height:1.23;overflow-wrap:anywhere}.t-copy small{color:var(--t-sub);font-size:11.5px;line-height:1.35}
.t-more{position:absolute;right:2px;top:3px;display:grid;place-items:center;width:44px;height:44px;border:0;background:none;color:#b5becc!important;touch-action:manipulation}.t-more svg{background:#ffffff0b;border-radius:50%;box-sizing:content-box;padding:2px}
.t-card .t-dim{margin:0 12px 3px;padding:0 3px}
.t-dim{--t-track:#59616e;display:grid;grid-template-columns:17px minmax(20px,1fr) 43px;align-items:center;gap:7px;min-height:44px}
.t-dim svg{color:#c3cbd6}.t-dim output{color:#d8dfe8;text-align:right;font-size:10.5px;font-weight:550;font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1.2}
.t-dim input[type=range]{display:block;width:100%;height:44px;min-height:44px;min-width:0;max-width:none;margin:0;padding:0;border:0;border-radius:6px;appearance:none;-webkit-appearance:none;background:transparent;touch-action:pan-y;cursor:pointer;accent-color:var(--t-accent)}
.t-dim input::-webkit-slider-runnable-track{height:5px;border-radius:99px;background:linear-gradient(to right,var(--t-accent) 0%,var(--t-accent) var(--pct),var(--t-track) var(--pct),var(--t-track) 100%)}
.t-dim input::-moz-range-track{height:5px;border-radius:99px;background:var(--t-track)}.t-dim input::-moz-range-progress{height:5px;border-radius:99px;background:var(--t-accent)}
.t-dim input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:15px;height:15px;margin-top:-5px;border-radius:50%;background:#fafbff;border:1px solid #22273466;box-shadow:0 1px 3px #0005}
.t-dim input::-moz-range-thumb{width:14px;height:14px;border:1px solid #22273466;border-radius:50%;background:#fafbff}
.t-dim input:disabled,.t-dim.t-unavail{opacity:.55;cursor:default}.t-card.t-limited .t-glyph{opacity:.65}
.t-card:has(.t-main:focus-visible),.t-main:focus-visible{outline:2px solid #d5e9ff;outline-offset:-3px}
.t-card.fan-tile.is-lit .t-blades,.t-sheet-in .t-mini.lit .t-blades{transform-origin:16px 16px;animation:thuis-fan 4s linear infinite}
@keyframes thuis-fan{to{transform:rotate(360deg)}}
.room-accessories{grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:14px}
.t-module{margin-top:13px;padding:18px;border:1px solid var(--t-border);border-radius:17px;background:#20242d}.t-module h2,.t-sheet h2,.t-sheet h3{margin:0;color:var(--t-ink);font-weight:600}
.t-module h2{font-size:17px}.t-module p{color:var(--t-sub);font-size:13px;margin:6px 0 12px}.t-modes,.t-medias{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}.t-medias{margin-top:12px}
.t-mode,.t-media{background:#2b303b;border:1px solid var(--t-border);border-radius:11px;text-align:left}.t-mode{min-height:59px;padding:10px 12px}.t-mode strong,.t-media strong{display:block;font-size:14px;font-weight:580}.t-mode small,.t-media small{display:block;font-size:11px;color:var(--t-sub)}.t-mode[aria-pressed=true]{background:#373044;border-color:#9383a8}.t-mode[aria-pressed=true] strong{color:#eee2ff}
.t-media{display:flex;align-items:center;gap:11px;min-height:61px;padding:9px 12px}.t-media svg{color:#a7bacd}.t-media span{flex:1}.t-media[aria-checked=true]{border-color:#788b9f}.t-media:disabled,.t-mode:disabled{opacity:.5}
.t-sheet{width:min(510px,calc(100vw - 32px));max-width:100%;border:1px solid #464d59;border-radius:25px;padding:0;background:#20252e;color:#f2f4f8;box-shadow:0 20px 70px #0008;margin:auto;overflow:hidden;position:fixed;inset:0;z-index:25;max-height:calc(100vh - 26px);max-height:calc(100dvh - 26px);color-scheme:dark;font:inherit}
.t-sheet::backdrop{background:rgba(4,8,15,.64);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
.t-sheet-fallback{height:max-content;box-shadow:0 0 0 200vmax #050a11a6}
.t-sheet-in{display:flex;flex-direction:column;max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px)}
.t-sheet-head{display:flex;align-items:center;gap:13px;padding:17px 19px;border-bottom:1px solid var(--t-border);background:#262a34}
.t-sheet-art{width:44px;height:44px;border-radius:14px;background:rgba(var(--t-rgb),.14)}.t-sheet-head small{color:#bac2ce;font-size:12px}.t-sheet h2{font-size:23px;line-height:1.24;letter-spacing:-.7px}.t-sheet h3{font-size:15px;letter-spacing:-.2px;margin:14px 0 8px}
.t-close{display:grid;place-items:center;width:44px;height:44px;margin-left:auto;border:0;color:#dbe2eb;background:#333944;border-radius:50%}
.t-sheet-body{padding:10px 19px 16px;overflow:auto;overscroll-behavior:contain}.t-groupdim{margin:7px 0 8px}.t-groupdim>strong{font-size:13px;font-weight:550;color:#c5cfdb}
.t-items{display:grid;gap:7px}.t-item{border-radius:12px;background:#2c323d;padding:4px 12px}
.t-item-head{display:flex;align-items:center;gap:10px;min-height:45px}.t-item-head strong{display:block;font-size:14px;font-weight:600}.t-item-head small{display:block;font-size:11px;line-height:1.2;color:#bec6d2}
.t-mini{width:31px;height:31px;color:#b0b9c9}.t-mini.lit{color:var(--t-accent)}
.t-switch{margin-left:auto;display:grid;place-items:center;min-width:47px;min-height:44px;padding:0;border:0;background:none}.t-switch>span{display:block;width:38px;height:23px;border-radius:99px;padding:3px;background:#626b79}.t-switch>span:before{content:'';display:block;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #16233436}.t-switch[aria-checked=true]>span{background:var(--t-accent)}.t-switch[aria-checked=true]>span:before{background:#232934;transform:translateX(15px)}.t-switch:disabled{opacity:.48}
.t-roomlink{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:46px;padding:8px 0 1px;font-weight:550;font-size:14px;border:0;background:none;color:#c4d7f0!important}
@media(min-width:1200px){.t-main{gap:15px;padding-left:19px}.t-card .t-dim{margin-left:17px;margin-right:17px}}
@media(max-width:900px){.t-main{gap:8px;padding-left:12px;padding-right:35px}.t-glyph{width:36px;height:36px}.t-glyph svg{width:27px;height:27px}.t-copy strong{font-size:14px}.t-more{right:0;top:0}}
@media(max-width:760px){.t-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:465px){.t-grid{gap:7px}.t-main{grid-template-columns:1fr;gap:6px;padding:12px 12px 2px;align-content:start}.t-copy strong{font-size:13px}.t-copy small{font-size:10.5px}.t-glyph{height:32px;width:32px;border-radius:10px}.t-card .t-dim{margin:0 8px 0;gap:3px;grid-template-columns:14px minmax(20px,1fr) 35px}.t-sheet{width:100%;max-width:100%;max-height:88vh;max-height:88dvh;inset:auto 0 0;border-radius:23px 23px 0 0;margin:0}.t-sheet-in{max-height:88vh;max-height:88dvh}.t-sheet-body{padding-bottom:max(16px,env(safe-area-inset-bottom))}}
@media(orientation:portrait) and (min-width:650px) and (max-width:1100px){
 .home-accessories{grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.home-accessories .t-card{min-height:clamp(126px,12.2vh,150px)}
 .home-accessories .t-main{padding:16px 43px 4px 17px;gap:14px}.home-accessories .t-glyph{width:46px;height:46px}.home-accessories .t-glyph svg{width:32px;height:32px}
 .home-accessories .t-copy strong{font-size:17px}.home-accessories .t-copy small{font-size:13px}.home-accessories .t-card .t-dim{margin:0 15px 8px}
}
@media(prefers-reduced-motion:reduce){.t-blades{animation:none!important}.t-glyph{transition:none}}
`;
