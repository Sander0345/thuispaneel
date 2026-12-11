export default `
.night-face,.night-blank{box-sizing:border-box}
.night-face{position:relative;isolation:isolate;min-height:100vh;min-height:100svh;overflow:hidden;padding:clamp(22px,5.5vh,52px) clamp(20px,5.4vw,82px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:14px;background:#0a1020;color:#eaf1ff}
:host([nachtkast]) .night-face{position:fixed;inset:0;min-height:0;z-index:2}
.night-face[hidden],.night-blank[hidden]{display:none!important}
.night-backdrop,.night-photo,.night-wash{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.night-backdrop{z-index:-1;background:linear-gradient(145deg,#17263e 0%,#1d334c 49%,#37526c 100%)}
.night-photo{object-fit:cover;object-position:center;opacity:.34;filter:saturate(.64)}
.night-wash{background:linear-gradient(155deg,rgba(7,15,34,.91) 0%,rgba(15,27,51,.88) 27%,rgba(15,31,53,.42) 67%,rgba(26,42,66,.5)),linear-gradient(0deg,#101d30ad 0%,transparent 43%)}
.night-head,.night-foot,.night-head-actions,.night-brand,.night-buttons,.night-facts,.night-weather,.night-button,.night-alarm{display:flex;align-items:center}
.night-head,.night-foot{justify-content:space-between;gap:16px}
.night-head-actions,.night-brand,.night-buttons{gap:10px}
.night-brand{font-size:clamp(16px,2.4vw,22px);font-weight:550;letter-spacing:-.04em}
.night-brand svg{color:#bcc6ff}
.night-center{align-self:center;padding:clamp(6px,3.8vh,44px) 0}
.night-date{font-size:clamp(16px,2.35vw,25px);color:#bfcee2;margin:0 0 2px;font-weight:450;letter-spacing:-.025em}
.night-date::first-letter{text-transform:uppercase}
.night-time{font-size:clamp(84px,min(22vw,34vh),204px);line-height:1.04;font-weight:400;letter-spacing:-.086em;font-variant-numeric:tabular-nums;margin:0 0 12px;color:#f4f6ff}
.night-facts{flex-wrap:wrap;gap:8px 18px;font-size:clamp(14px,1.9vw,19px);color:#d7e2f1}
.night-alarm,.night-weather{gap:8px;line-height:1.3}
.night-alarm svg{color:#c3b9fb}
.night-weather{border-left:1px solid #8da6c654;padding-left:17px}
.night-weather-label{color:#bbcadc}
.night-button,.night-home{border:1px solid #9aafcc46;background:#233249d9;color:#eaf2ff;font-family:inherit;font-weight:500;cursor:pointer;min-height:48px;line-height:1.15;border-radius:15px;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:12px 19px;font-size:clamp(13px,1.6vw,16px)}
.night-button:hover:not(:disabled),.night-home:hover:not(:disabled){filter:brightness(1.13)}
.night-primary{background:#d7e4ff;color:#152842;border-color:#dbe7fd}
.night-home{min-width:48px;padding:0}
.night-dim{min-height:44px;background:transparent;border-color:transparent;padding:4px 8px;font-size:13px;color:#c5d3e6}
.night-head .badge{background:#1b2b42;color:#cddced;border-color:#43556d}
.night-blank{z-index:40;position:fixed;inset:0;margin:0;width:100%;height:100%;display:block;padding:0;border:0!important;border-radius:0;background:#000!important;box-shadow:none!important;outline:0!important;transform:none!important;filter:none!important;cursor:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
:host([night-black]){background:#000}
:host([night-black]) .feedback{display:none!important}
@media(max-width:480px){.night-face{padding:22px 18px}.night-dim{font-size:12px}.night-buttons{gap:6px;flex-wrap:wrap}.night-button{padding:10px 12px}.night-home{min-width:44px}.night-facts{gap:10px}.night-weather{padding-left:10px}.night-foot{gap:6px}.night-brand{gap:6px}}
@media(max-height:360px){.night-face{padding:10px 16px;gap:3px;overflow:auto}.night-center{padding:0}.night-time{margin:0;font-size:clamp(50px,26vh,85px)}}
`;
