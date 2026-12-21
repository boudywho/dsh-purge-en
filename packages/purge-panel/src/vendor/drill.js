import { apiUrl } from "../api/client.js";
import React from "react";
import {
  platformDisplay,
  platformLabel,
} from "../../../../lib/platform-display.js";
// UI derived from YuJunZhiXue/dsh-purge 1.1.71 (MIT). See LICENSE.

export const __dshPurgeDrill = (() => {
  var module = { exports: {} };
  var exports = module.exports;

  var module = { exports: {} };
  var exports = module.exports;
  Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

  const h = React.createElement;

  /*
   * The Drill Bench is its own floating window: position:fixed, positioned with left/top/width/height.
   * It adds no padding to the official frame and never changes the official input width. When embedded in the purge panel it goes through .rt-embedded.
   */
  const CSS = `
.rt-dock{position:fixed;top:12px;right:12px;z-index:20;display:flex;flex-direction:column;box-sizing:border-box;
  background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#1c1c1c) 52%,transparent);
  backdrop-filter:blur(20px) saturate(1.3);-webkit-backdrop-filter:blur(20px) saturate(1.3);
  border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#444) 70%,transparent);
  border-radius:12px;
  box-shadow:0 18px 48px color-mix(in srgb,#000 28%,transparent);pointer-events:auto;color:var(--dsw-alias-label-primary);
  font-size:13px;line-height:1.5}
.rt-dock.rt-embedded{position:relative;inset:auto;width:100%;height:100%;max-width:none;border:0;border-radius:0;box-shadow:none;background:transparent!important;backdrop-filter:none;-webkit-backdrop-filter:none}
.rt-grip,.rt-resize-r,.rt-resize-b,.rt-resize-c{position:absolute;z-index:3;touch-action:none}
.rt-grip{left:-3px;top:0;bottom:0;width:8px;cursor:ew-resize;background:transparent}
.rt-resize-r{right:-3px;top:0;bottom:14px;width:8px;cursor:ew-resize}
.rt-resize-b{left:8px;right:14px;bottom:-3px;height:8px;cursor:ns-resize}
.rt-resize-c{right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize}
.rt-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-title{font-weight:600;font-size:14px;display:flex;align-items:center;gap:6px;white-space:nowrap}
.rt-dot{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.rt-spacer{flex:1}
.rt-btn{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:inherit;
  border-radius:6px;padding:3px 9px;font-size:12px;cursor:pointer;font-family:inherit;white-space:nowrap}
.rt-btn:hover{border-color:var(--dsw-alias-border-l2)}
/* brand-primary is near-white in the dark theme (#f9fafb); using it as a background with #fff text gives white on white.
   Use the host's inverted label token. Wallpapers may make bg-base transparent, so it cannot serve as a text color. */
.rt-btn-primary{background:var(--dsw-alias-label-primary,#111);border-color:var(--dsw-alias-label-primary,#111);color:var(--dsw-alias-label-primary-inverted,var(--dsw-alias-bg-layer-1,#fff))}
.rt-btn-primary:hover{opacity:.9}
.rt-btn:disabled{opacity:.5;cursor:default}
.rt-tabs{display:flex;flex-wrap:wrap;gap:2px;padding:6px 12px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-tab{padding:8px 10px 7px;border-radius:0;cursor:pointer;font-size:12.5px;color:var(--dsw-alias-label-secondary);
  display:inline-flex;align-items:center;gap:5px;border-bottom:2px solid transparent;margin-bottom:-1px;background:transparent}
.rt-tab:hover{color:var(--dsw-alias-label-primary)}
.rt-tab.on{color:var(--dsw-alias-label-primary);background:transparent;font-weight:600;border-bottom-color:var(--dsw-alias-brand-primary,#6dbf8c)}
/* Unread dot: this tab has new content (new asset / new finding / new score / new step...); it disappears once you open it */
.rt-tab-dot{width:7px;height:7px;border-radius:50%;background:#ef4444;flex:none;
  box-shadow:0 0 0 2px color-mix(in srgb, #ef4444 22%, transparent)}
.rt-body{flex:1;min-height:0;display:flex;flex-direction:column}
.rt-split{flex:1;min-height:0;display:flex}
.rt-side{width:200px;flex:none;border-right:1px solid var(--dsw-alias-border-l1);overflow:auto;padding:8px}
.rt-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.rt-seg{padding:7px 8px;border-radius:6px;cursor:pointer;margin-bottom:4px;border:1px solid transparent}
.rt-seg:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-seg.on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-brand-primary)}
.rt-seg-cidr{font-family:ui-monospace,Menlo,monospace;font-size:12.5px}
.rt-seg-meta{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.rt-toolbar{display:flex;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap;align-items:center}
.rt-input{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:inherit;
  border-radius:6px;padding:4px 8px;font-size:12px;font-family:inherit;outline:none;min-width:0}
.rt-input:focus{border-color:var(--dsw-alias-brand-primary)}
.rt-input option,.rt-eng-select option{background:var(--dsw-alias-bg-layer-1,#1c1c1c);color:var(--dsw-alias-label-primary,#f2f2f2)}
.rt-eng-select{color:var(--dsw-alias-label-primary,#f2f2f2);background:var(--dsw-alias-bg-layer-2,#2a2a2a)}
.rt-table{flex:1;overflow:auto}
.rt-row{display:grid;grid-template-columns:150px 74px 104px 1.15fr 1fr;gap:8px;padding:6px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center;cursor:pointer;font-size:12.5px}
.rt-row:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-row.head{cursor:default;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:600;position:sticky;top:0;
  background:var(--dsw-alias-bg-layer-1);z-index:1}
.rt-row.head:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-mono{font-family:ui-monospace,Menlo,monospace}
.rt-tag{display:inline-block;padding:0 5px;border-radius:4px;font-size:11px;margin-right:4px;
  border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-tag-passive{color:#8b5cf6;border-color:#8b5cf655;background:#8b5cf61a}
.rt-tag-active{color:#f59e0b;border-color:#f59e0b55;background:#f59e0b1a}
.rt-tag-live{color:#10b981;border-color:#10b98155;background:#10b9811a}
.rt-tag-warn{color:#ef4444;border-color:#ef444455;background:#ef44441a}
/* Discipline hint bar: pinned to the top of the block when delivery requirements are unmet (not a Behinder/Godzilla shell, no suo5 tunnel) */
.rt-hint{border-radius:6px;padding:7px 9px;margin-bottom:8px;font-size:11.5px;line-height:1.6;
  border:1px dashed #ef444488;background:#ef44440f;color:var(--dsw-alias-label-primary)}
.rt-hint b{color:#ef4444}
.rt-tag-dead{color:var(--dsw-alias-label-secondary)}
.rt-expand{grid-column:1/-1;padding:8px 4px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.rt-kv{display:flex;gap:8px;margin-bottom:3px;align-items:baseline}
.rt-kv b{color:var(--dsw-alias-label-primary);font-weight:600;min-width:64px;flex:none}
/* Graph view removed (see AssetsTab: asset relationships are handled by the "domain dimension" and the redteam_attack_path tool) */
.rt-pane{flex:1;min-height:0;overflow:auto;padding:12px}
.rt-card{border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#444) 75%,transparent);border-radius:8px;padding:10px;margin-bottom:10px;
  background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#2a2a2a) 48%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.rt-card h4{margin:0 0 6px;font-size:13px}
.rt-env-head,.rt-env-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rt-env-head{justify-content:space-between}
.rt-env-head h4{margin:0}
.rt-env-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:6px 18px;margin:10px 0}
.rt-env-line{min-width:0;justify-content:space-between;border-bottom:1px solid var(--dsw-alias-border-l1);padding:5px 0}
.rt-env-line .rt-tag{white-space:normal;overflow-wrap:anywhere;margin:0}
.rt-env-note{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);margin:6px 0 0}
.rt-textarea{width:100%;min-height:260px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);
  color:inherit;border-radius:6px;padding:8px;font-size:12.5px;font-family:ui-monospace,Menlo,monospace;
  line-height:1.6;resize:vertical;outline:none;box-sizing:border-box}
.rt-textarea:focus{border-color:var(--dsw-alias-brand-primary)}
.rt-list{width:210px;flex:none;border-right:1px solid var(--dsw-alias-border-l1);overflow:auto;padding:8px}
.rt-item{padding:7px 8px;border-radius:6px;cursor:pointer;margin-bottom:4px;border:1px solid transparent}
.rt-item:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-item.on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-brand-primary)}
.rt-item-name{font-weight:600;font-size:12.5px}
.rt-item-desc{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rt-empty{padding:24px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.rt-err{color:var(--dsw-alias-state-error-primary);font-size:12px;padding:6px 10px}
.rt-foot{padding:8px 12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;
  color:var(--dsw-alias-label-secondary);display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.rt-icon-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;border:1px solid var(--dsw-alias-border-l1);
  background:transparent;color:inherit;border-radius:6px;padding:6px 8px;cursor:pointer;font-family:inherit;font-size:12.5px}
.rt-icon-btn:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-icon-btn.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.rt-hbtn{border:1px solid var(--dsw-alias-border-l1);background:transparent;color:inherit;border-radius:6px;
  padding:2px 8px;font-size:12px;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:5px}
.rt-hbtn:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-hbtn.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.rt-test{display:inline-block;padding:0 5px;border-radius:4px;font-size:11px;white-space:nowrap;
  border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.rt-test-testing{color:#f59e0b;border-color:#f59e0b55;background:#f59e0b1a}
.rt-test-tested{color:#10b981;border-color:#10b98155;background:#10b9811a}
.rt-test-blocked{color:#fff;background:#ef4444;border-color:#ef4444}
.rt-test-abandoned{color:#94a3b8;border-color:#94a3b855;background:#94a3b81a}
.rt-test-no_surface{color:#6366f1;border-color:#6366f155;background:#6366f11a}
.rt-scope-testing{color:#5b21b6;background:#ddd6fe}
.rt-pri{display:inline-block;padding:0 6px;border-radius:4px;font-size:11px;font-weight:600;white-space:nowrap}
.rt-pri-high{color:#fff;background:#ef4444}
.rt-pri-medium{color:#fff;background:#f59e0b}
.rt-pri-low{color:#fff;background:#94a3b8}
.rt-score-row{display:grid;grid-template-columns:16px 62px minmax(0,1fr) 116px 66px;gap:8px;padding:7px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center;font-size:12.5px;cursor:pointer}
.rt-score-row:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-score-row.head{cursor:default;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:600;
  position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);z-index:1}
.rt-score-detail{grid-column:1/-1;padding:8px 4px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
/* Score targets are grouped by the 8 categories of the merged edition: a category header plus the group sorted by score ascending */
.rt-score-group{display:flex;align-items:center;gap:8px;padding:7px 10px 5px;margin-top:2px;
  font-size:12px;font-weight:600;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}
.rt-score-group:first-child{border-top:none}
.rt-score-group .rt-sg-sub{font-weight:400;font-size:11px;color:var(--dsw-alias-label-secondary)}
/* ── Sessions and entry points: every card is split into "title row / key facts / usable commands / notes" so a line does not blur into one blob ── */
.rt-sess-facts{display:flex;flex-direction:column;gap:2px;margin-top:5px}
.rt-sess-fact{display:flex;gap:6px;font-size:11.5px;line-height:1.5}
.rt-sess-fact>b{flex:none;min-width:62px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.rt-sess-fact>span{min-width:0;overflow-wrap:anywhere}
.rt-sess-cmd{margin-top:6px}
.rt-sess-cmd>b{display:block;font-size:11px;color:var(--dsw-alias-label-secondary);margin-bottom:3px;font-weight:600}
.rt-sess-fold{margin-top:6px;font-size:11.5px}
.rt-sess-fold>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);user-select:none}
.rt-sess-fold>summary:hover{color:var(--dsw-alias-label-primary)}
.rt-score-row .rt-scope{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.rt-score-form{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}
.rt-score-form input,.rt-score-form select{width:100%;box-sizing:border-box}
.rt-vrow{display:grid;grid-template-columns:62px minmax(0,1fr) 132px 108px 74px 52px;gap:8px;padding:6px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center;font-size:12.5px;cursor:pointer}
.rt-vrow:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-vrow.head{cursor:default;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:600;
  position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);z-index:1}
.rt-vdetail{grid-column:1/-1;padding:8px 4px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.rt-vdetail .rt-kv{margin-bottom:4px}
.rt-actions{display:flex;gap:6px;margin-top:6px}
.rt-section{padding:8px 10px 2px;font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.rt-link{color:var(--dsw-alias-brand-primary);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-link:hover{text-decoration:underline}
.rt-full{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;
  background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5;
  border-top:3px solid var(--dsw-alias-brand-primary)}
.rt-full .rt-head{padding:12px 18px}
.rt-full .rt-tabs{padding:10px 18px 0;gap:6px;flex-wrap:wrap}
.rt-full .rt-side{width:260px}
.rt-full .rt-list{width:280px}
.rt-full .rt-row{grid-template-columns:190px 90px 130px 1.4fr 1.2fr}
.rt-full .rt-vrow{grid-template-columns:80px minmax(0,1.6fr) 200px 150px 90px 64px}
.rt-full .rt-pane{padding:18px}
.rt-full .rt-textarea{min-height:60vh}
.rt-full .rt-foot{padding:10px 18px;font-size:12px}
.rt-full .rt-body{max-width:1400px;width:100%;margin:0 auto;flex:1;min-height:0;display:flex;flex-direction:column}
.rt-chain{flex:1;overflow:auto;padding:10px 12px}
.rt-step{display:flex;gap:10px;padding:8px 6px;border-left:2px solid var(--dsw-alias-border-l1);margin-left:6px}
.rt-step:last-child{border-left-color:transparent}
.rt-step-dot{width:22px;height:22px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:11px;font-weight:700;color:#fff;background:#64748b;margin-left:-13px}
.rt-step-body{min-width:0}
.rt-step-title{font-weight:600;font-size:13px}
.rt-step-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:2px;word-break:break-word}
.rt-stage-recon{background:#6366f1}
.rt-stage-vuln{background:#f59e0b}
.rt-stage-exploit{background:#ef4444}
.rt-stage-access{background:#10b981}
.rt-stage-pivot{background:#8b5cf6}
.rt-stage-data{background:#0ea5e9}
.rt-stage-other{background:#64748b}
.rt-step-head{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.rt-step-time{font-size:11px;color:var(--dsw-alias-label-secondary);margin-left:auto;white-space:nowrap}
.rt-step-detail{font-size:12px;margin-top:5px;white-space:pre-wrap;word-break:break-word;
  border-left:2px solid var(--dsw-alias-border-l1);padding:2px 0 2px 9px;line-height:1.6}
.rt-chip{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;padding:1px 7px;border-radius:5px;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);margin:4px 5px 0 0;max-width:100%}
.rt-chip>i{font-style:normal;color:var(--dsw-alias-label-secondary);font-size:10.5px}
.rt-chip>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px}
.rt-stage-tag{display:inline-block;padding:0 6px;border-radius:4px;font-size:11px;color:#fff;font-weight:600}
.rt-st-recon{background:#6366f1}.rt-st-vuln{background:#f59e0b}.rt-st-exploit{background:#ef4444}
.rt-st-access{background:#10b981}.rt-st-pivot{background:#8b5cf6}.rt-st-data{background:#0ea5e9}.rt-st-other{background:#64748b}
.rt-sev{display:inline-block;padding:0 6px;border-radius:4px;font-size:11px;font-weight:600;border:1px solid transparent}
.rt-sev-critical{color:#fff;background:#b91c1c}.rt-sev-high{color:#fff;background:#ef4444}
.rt-sev-medium{color:#7c2d12;background:#fdba74}.rt-sev-low{color:#1e3a8a;background:#bfdbfe}
.rt-sev-info{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.rt-dot-on{display:inline-block;width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 0 3px #10b98133}
.rt-dot-off{display:inline-block;width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px #ef444433}
.rt-dot-unk{display:inline-block;width:7px;height:7px;border-radius:50%;background:#94a3b8;box-shadow:0 0 0 3px #94a3b833}
.rt-sess-grid{display:grid;grid-template-columns:1fr;gap:8px;padding:10px 12px}
.rt-sess{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:9px 10px;background:var(--dsw-alias-bg-layer-2)}
.rt-sess-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-sess-title{font-weight:600;font-size:12.5px;font-family:ui-monospace,Menlo,monospace;word-break:break-all}
.rt-sess-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:3px;word-break:break-word}
.rt-code{font-family:ui-monospace,Menlo,monospace;font-size:11px;background:var(--dsw-alias-bg-base);
  border:1px solid var(--dsw-alias-border-l1);border-radius:4px;padding:1px 5px;cursor:pointer;word-break:break-all}
.rt-code:hover{border-color:var(--dsw-alias-brand-primary)}
.rt-evi{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;margin-top:8px}
.rt-evi-head{display:flex;align-items:center;gap:8px;padding:5px 9px;background:var(--dsw-alias-bg-layer-2);
  font-size:11.5px;font-weight:600;border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-evi-body{margin:0;padding:9px 11px;font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.6;
  white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;background:var(--dsw-alias-bg-base)}
.rt-evi-body.req{max-height:220px}
.rt-hl-req{color:#10b981;font-weight:600}
.rt-hl-res{color:#0ea5e9;font-weight:600}
.rt-gain{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:12px;
  color:#065f46;background:#a7f3d0;border:1px solid #10b98155}
.rt-total{font-size:20px;font-weight:700;font-family:ui-monospace,Menlo,monospace}
.rt-sidehead{padding:7px 8px 2px;font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);
  display:flex;align-items:center;gap:5px}
.rt-sidehead-btn{cursor:pointer;outline:none;padding:6px 6px 5px;border-radius:5px;user-select:none}
.rt-sidehead-btn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1)}
.rt-sidehead-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-scope{display:inline-block;padding:0 4px;border-radius:3px;font-size:10px;font-weight:700;line-height:15px;flex:none}
.rt-scope-internal{color:#0e7490;background:#a5f3fc}
.rt-scope-external{color:#9a3412;background:#fed7aa}
.rt-hits{display:flex;flex-direction:column;gap:6px;margin-top:7px}
.rt-hit{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:6px;
  padding:7px 9px;background:var(--dsw-alias-bg-layer-2)}
.rt-hit-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-hit-idx{width:16px;height:16px;border-radius:50%;background:#10b981;color:#fff;font-size:10.5px;font-weight:700;
  display:inline-flex;align-items:center;justify-content:center;flex:none}
.rt-hit-target{font-family:ui-monospace,Menlo,monospace;font-weight:600;font-size:12px;word-break:break-all}
.rt-hit-time{margin-left:auto;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-hit-evi{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;word-break:break-word;
  background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:6px 8px;margin-top:5px}
.rt-hit-note{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:4px}
.rt-cred{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #f59e0b;border-radius:6px;
  padding:8px 10px;background:var(--dsw-alias-bg-layer-2);margin-bottom:7px}
.rt-cred-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-cred-host{font-family:ui-monospace,Menlo,monospace;font-weight:600;font-size:12.5px;word-break:break-all}
.rt-secret{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;line-height:1.6;background:#fef3c7;color:#78350f;
  border:1px solid #f59e0b66;border-radius:5px;padding:6px 9px;margin-top:6px;white-space:pre-wrap;word-break:break-all;
  user-select:all;cursor:text}
.rt-secret-none{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:var(--dsw-alias-state-error-primary);
  border:1px dashed var(--dsw-alias-state-error-primary);border-radius:5px;padding:5px 9px;margin-top:6px}
.rt-cred-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:5px;word-break:break-word}
.rt-stage-score{background:#10b981}
.rt-counted{font-family:ui-monospace,Menlo,monospace;font-size:12px;font-weight:700;color:#065f46;background:#a7f3d0;border:1px solid #10b98155;border-radius:9px;padding:0 7px}
.rt-scorepts{font-size:11.5px;font-weight:700;color:#065f46;background:#a7f3d0;border:1px solid #10b98155;
  border-radius:10px;padding:0 7px;white-space:nowrap}
.rt-livebar{display:flex;align-items:center;gap:7px;padding:7px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-2);flex-wrap:wrap}
.rt-live-dot{width:8px;height:8px;border-radius:50%;background:#10b981;flex:none;animation:rt-pulse 1.6s ease-in-out infinite}
.rt-live-dot.idle{background:#94a3b8;animation:none}
@keyframes rt-pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 #10b98166}50%{opacity:.5;box-shadow:0 0 0 5px #10b98100}}
.rt-live-body{padding:8px 12px 2px;max-height:44vh;overflow:auto}
.rt-atest{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:6px;
  padding:7px 10px;background:var(--dsw-alias-bg-layer-2);margin-bottom:6px}
.rt-atest.past{border-left-color:#94a3b8;opacity:.85}
.rt-atest-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-atest-ip{font-family:ui-monospace,Menlo,monospace;font-weight:600;font-size:12.5px;word-break:break-all}
.rt-atest-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:3px;word-break:break-word}
.rt-atest-notes{font-family:ui-monospace,Menlo,monospace;font-size:11px;line-height:1.6;white-space:pre-wrap;
  word-break:break-word;background:var(--dsw-alias-bg-base);border-radius:4px;padding:5px 7px;margin-top:4px;max-height:76px;overflow:auto}
.rt-concl{display:flex;align-items:center;gap:4px;padding:6px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-2);flex-wrap:wrap}
.rt-concl-i{display:inline-flex;align-items:baseline;gap:4px;padding:2px 8px;border-radius:6px;cursor:pointer;
  border:1px solid transparent}
.rt-concl-i:hover{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.rt-concl-i.on{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-1)}
.rt-concl-i b{font-family:ui-monospace,Menlo,monospace;font-size:14px;font-weight:700}
.rt-concl-i>span{color:var(--dsw-alias-label-secondary);font-size:11.5px}
.rt-more{color:var(--dsw-alias-brand-primary);font-size:11.5px;cursor:pointer;user-select:none;margin-top:4px;display:inline-block}
.rt-more:hover{text-decoration:underline}
.rt-subtabs{display:flex;gap:4px;padding:6px 10px 0;border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center}
.rt-subtab{padding:4px 10px;border-radius:6px 6px 0 0;cursor:pointer;font-size:12px;color:var(--dsw-alias-label-secondary)}
.rt-subtab.on{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);font-weight:600}
.rt-sevbar{width:3px;border-radius:2px;align-self:stretch;flex:none;margin-right:2px}
/* ── Fold level hierarchy ─────────────────────────────────────────────────────
   L1 fold head .rt-sec: full width, no radius, no border, left color bar, deep background -- always "flat"
   L2 content card .rt-atest/.rt-hit/.rt-cred/.rt-evi: inset, bordered, rounded -- stands up
   L3 detail/long text .rt-clip-body / .rt-evi-body: no border, lightest, monospace
   L4 child container .rt-sec-body: left indent + vertical guide line, saying it "belongs to the head above"
   ──────────────────────────────────────────────────────────────────────────── */
.rt-sec-wrap{margin:0}
.rt-sec{display:flex;align-items:center;gap:8px;padding:7px 12px 7px 9px;cursor:pointer;
  background:var(--dsw-alias-bg-layer-2);border-left:3px solid var(--dsw-alias-border-l2);
  border-top:1px solid var(--dsw-alias-border-l1);user-select:none;outline:none}
.rt-sec:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-sec:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-sec.flat{cursor:default}
.rt-sec.flat:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-sec-caret{flex:none;width:11px;font-size:10px;color:var(--dsw-alias-label-secondary);text-align:center}
.rt-sec-title{font-weight:600;font-size:13px;white-space:nowrap}
.rt-sec-count{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-sec-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-sec-right{margin-left:auto;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;flex:none}
.rt-sec.t-stage{border-left-color:#8b5cf6}
.rt-sec.t-target{border-left-color:#0ea5e9}
.rt-sec.t-folder{border-left-color:#64748b}
.rt-sec.t-test{border-left-color:#10b981}
.rt-sec.t-queue{border-left-color:#f59e0b}
.rt-sec.t-past{border-left-color:#94a3b8}
.rt-sec-body{margin-left:12px;border-left:1px solid var(--dsw-alias-border-l1);padding:7px 0 3px 10px}
.rt-sec-body>.rt-atest:last-child,.rt-sec-body>.rt-hit:last-child{margin-bottom:2px}
/* Long-text fold (L3): a 2-line fading preview by default, height-capped scrolling once expanded */
.rt-clip{margin-top:6px}
.rt-clip-head{display:flex;align-items:center;gap:6px}
.rt-clip-label{font-size:11px;color:var(--dsw-alias-label-secondary);font-weight:600}
.rt-clip-body{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;
  word-break:break-word;background:var(--dsw-alias-bg-base);border-radius:5px;padding:6px 8px;margin-top:3px}
.rt-clip:not(.open) .rt-clip-body{max-height:46px;overflow:hidden;
  -webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}
.rt-clip.open .rt-clip-body{max-height:340px;overflow:auto}
.rt-flow{padding:10px 12px 16px}
.rt-flow-start,.rt-flow-end{font-size:11.5px;color:var(--dsw-alias-label-secondary);padding:4px 0}
.rt-flow-end{font-weight:600;color:var(--dsw-alias-label-primary)}
.rt-flow-link{display:flex;align-items:center;gap:8px;padding:3px 0 3px 10px}
.rt-flow-arrow{color:var(--dsw-alias-border-l2);font-size:11px;flex:none}
.rt-flow-action{font-size:11.5px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-flow-action.inferred{opacity:.7;font-style:italic}
.rt-flow-node{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:8px;
  padding:8px 11px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;outline:none}
.rt-flow-node:hover{border-color:var(--dsw-alias-border-l2)}
.rt-flow-node:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-flow-node.overflow{border-left-color:#94a3b8;opacity:.75}
.rt-flow-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rt-flow-idx{width:18px;height:18px;border-radius:50%;background:#10b981;color:#fff;font-size:11px;font-weight:700;
  display:inline-flex;align-items:center;justify-content:center;flex:none}
.rt-flow-node.overflow .rt-flow-idx{background:#94a3b8}
.rt-flow-name{font-weight:600;font-size:13px}
.rt-flow-pts{margin-left:auto;font-family:ui-monospace,Menlo,monospace;font-size:12.5px;font-weight:700;color:#065f46;
  background:#a7f3d0;border:1px solid #10b98155;border-radius:10px;padding:0 8px;white-space:nowrap}
.rt-flow-pts.off{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.rt-flow-times{font-size:11px;color:var(--dsw-alias-label-secondary)}
.rt-flow-target{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;margin-top:4px;word-break:break-all;
  color:var(--dsw-alias-label-secondary)}
.rt-flow-gain{font-size:12px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-flow-detail{margin-top:7px;padding-top:7px;border-top:1px dashed var(--dsw-alias-border-l1)}
.rt-hflow-wrap{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
.rt-hflow{display:flex;align-items:center;gap:0;padding:16px 12px;overflow-x:auto;flex-wrap:nowrap}
.rt-hflow-item{display:flex;align-items:center;flex:none}
.rt-hflow-start,.rt-hflow-end{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;padding:0 4px}
.rt-hflow-end{font-weight:600;color:var(--dsw-alias-label-primary)}
.rt-hflow-arrow{color:var(--dsw-alias-border-l2);padding:0 5px;font-size:13px;flex:none}
.rt-hflow-node{display:flex;align-items:center;gap:5px;border:1px solid var(--dsw-alias-border-l1);
  border-left:3px solid #10b981;border-radius:7px;padding:5px 8px;background:var(--dsw-alias-bg-layer-2);
  cursor:pointer;white-space:nowrap;outline:none}
.rt-hflow-node:hover{border-color:var(--dsw-alias-border-l2)}
.rt-hflow-node:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-hflow-node.overflow{border-left-color:#94a3b8;opacity:.72}
.rt-hflow-node.open{border-color:var(--dsw-alias-brand-primary)}
.rt-hflow-pts{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;color:#065f46;background:#a7f3d0;
  border-radius:8px;padding:0 6px}
.rt-hflow-node.overflow .rt-hflow-pts{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}
.rt-hflow-name{font-size:11.5px}
.rt-hflow-n{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.rt-rep-list{padding:10px 12px 14px}
.rt-rep-tools{display:flex;gap:6px;justify-content:flex-end;margin-bottom:8px}
.rt-rep{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:8px;
  padding:9px 11px;margin-bottom:10px;background:var(--dsw-alias-bg-layer-2)}
.rt-rep-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rt-rep-idx{font-size:15px;color:#10b981;font-weight:700;flex:none}
.rt-rep-name{font-weight:600;font-size:13px}
.rt-rep-meta{font-size:12px;margin-top:4px;color:var(--dsw-alias-label-secondary);word-break:break-word}
.rt-rep-meta b{color:var(--dsw-alias-label-primary);font-weight:600;margin-right:2px}
.rt-rep-missing{font-size:11.5px;color:var(--dsw-alias-state-error-primary);margin-top:6px;
  border:1px dashed var(--dsw-alias-state-error-primary);border-radius:5px;padding:5px 8px}
.rt-rep-req{margin-top:7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;overflow:hidden}
.rt-rep-req-head{display:flex;align-items:center;gap:7px;padding:4px 8px;font-size:11.5px;font-weight:600;
  background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-rep-http{margin:0;padding:8px 10px;font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;max-height:240px;overflow:auto;background:var(--dsw-alias-bg-base)}
/* ── "Where did this step come from" in the report: action steps / commands / credentials / tunnel ───────────── */
.rt-rep-trace{margin-top:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;padding:8px 10px;
  background:var(--dsw-alias-bg-base)}
.rt-rep-trace-head{display:flex;align-items:center;gap:7px;margin-bottom:5px}
.rt-rep-trace-title{font-weight:600;font-size:12.5px}
.rt-rep-trace-how{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:6px}
.rt-rep-step{border-left:2px solid var(--dsw-alias-border-l1);padding:2px 0 6px 9px;margin-bottom:6px}
.rt-rep-step-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.rt-rep-step-no{width:17px;height:17px;border-radius:50%;background:var(--dsw-alias-label-primary,#111);color:var(--dsw-alias-label-primary-inverted,var(--dsw-alias-bg-layer-1,#fff));
  font-size:10.5px;display:flex;align-items:center;justify-content:center;flex:none}
.rt-rep-step-title{font-weight:600;font-size:12.5px}
.rt-rep-step-detail{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.rt-rep-step-cmd{font-size:11.5px;margin-top:4px;display:flex;gap:6px;align-items:flex-start;flex-wrap:wrap}
.rt-rep-step-cmd .rt-mono{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);
  border-radius:5px;padding:2px 6px;word-break:break-all}
.rt-rep-step-result{font-size:11.5px;margin-top:3px;word-break:break-word}
.rt-rep-src{margin-top:6px;padding-top:6px;border-top:1px dashed var(--dsw-alias-border-l1)}
.rt-rep-src-title{font-weight:600;font-size:12px;margin-bottom:3px}
/* ── Full-chain attack path graph ─────────────────────────────────────────────── */
.rt-ap{padding:10px 12px 18px;overflow:auto}
.rt-ap-stage{margin-bottom:2px}
.rt-ap-head{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--dsw-alias-bg-layer-2);
  border-left:4px solid #64748b;border-top:1px solid var(--dsw-alias-border-l1);border-radius:6px 6px 0 0}
.rt-ap-no{width:20px;height:20px;border-radius:5px;color:#fff;font-size:11px;font-weight:700;flex:none;
  display:inline-flex;align-items:center;justify-content:center}
.rt-ap-name{font-weight:700;font-size:13.5px}
.rt-ap-en{font-size:10px;color:var(--dsw-alias-label-secondary);letter-spacing:.3px}
.rt-ap-phase{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-ap-goal{display:flex;align-items:baseline;gap:8px;padding:6px 10px 6px 9px;font-size:12px;
  border-left:4px solid #64748b;background:var(--dsw-alias-bg-layer-1)}
.rt-ap-goal-tag{font-size:10.5px;font-weight:700;border:1px solid;border-radius:4px;padding:0 5px;white-space:nowrap;flex:none}
.rt-ap-result{padding:7px 10px 3px;border-left:4px solid transparent}
.rt-ap-result-head{display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap}
.rt-ap-pts{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;color:#065f46;background:#a7f3d0;
  border:1px solid #10b98155;border-radius:10px;padding:0 7px;white-space:nowrap}
.rt-ap-pts.off{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
/* Hits capped per service or self-built and therefore unscored: the score is greyed out (+0) so it does not look like points were added */
.rt-ap-pts.uncounted{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.rt-ap-nth{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-ap-hit{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:6px;
  padding:6px 9px;margin-bottom:5px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;outline:none}
.rt-ap-hit:hover{border-color:var(--dsw-alias-border-l2)}
.rt-ap-hit:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-ap-hit.overflow{border-left-color:#94a3b8;opacity:.75}
.rt-ap-hit-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-ap-hit-name{font-weight:600;font-size:12.5px}
.rt-ap-hit-target{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:var(--dsw-alias-label-secondary);
  margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46%}
.rt-ap-act{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:3px}
.rt-ap-act.inferred{font-style:italic;opacity:.75}
.rt-ap-none{font-size:11.5px;color:var(--dsw-alias-label-secondary);padding:2px 0 4px}
.rt-ap-trans{display:flex;align-items:center;gap:7px;padding:2px 0 2px 14px}
.rt-ap-trans-t{font-size:11px;color:var(--dsw-alias-label-secondary)}
/* Lateral path graph */
.rt-ap-h{display:flex;align-items:stretch;padding:10px 12px 14px;overflow-x:auto;flex:1;min-height:0}
.rt-ap-col{display:flex;align-items:stretch;flex:none}
.rt-ap-col-arrow{align-self:center;color:var(--dsw-alias-border-l2);padding:0 6px;font-size:12px;flex:none}
.rt-hcol{width:228px;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);
  border-top:3px solid #64748b;border-radius:7px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.rt-hcol-goal{font-size:11px;color:var(--dsw-alias-label-secondary);padding:5px 8px;line-height:1.45;
  border-bottom:1px solid var(--dsw-alias-border-l1);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rt-hcol-body{padding:6px 8px;flex:1;min-height:0;overflow:auto}
.rt-hcol-hit{display:flex;align-items:center;gap:5px;font-size:11px;margin-bottom:3px}
.rt-hcol-hit.off{opacity:.6}
.rt-hcol-pts{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;font-weight:700;color:#065f46;background:#a7f3d0;
  border-radius:7px;padding:0 5px;flex:none}
.rt-hcol-hit.off .rt-hcol-pts{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2)}
.rt-hcol-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-hcol-none{font-size:11px;color:var(--dsw-alias-label-secondary)}
.rt-hcol-secs{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
.rt-hcol-sec{font-size:10px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);
  border-radius:4px;padding:0 4px}
.rt-hcol-attck{font-family:ui-monospace,Menlo,monospace;font-size:9.5px;color:var(--dsw-alias-label-secondary);
  padding:4px 8px;border-top:1px solid var(--dsw-alias-border-l1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-ap-cum{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-ap-sub{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);margin:6px 0 3px}
.rt-ap-assets,.rt-ap-tunnels{display:flex;flex-direction:column;gap:3px}
.rt-ap-asset{display:flex;align-items:center;gap:6px;font-size:11.5px;padding:3px 6px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1)}
.rt-ap-tunnel{display:flex;align-items:center;gap:6px;font-size:11.5px;padding:4px 7px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #f59e0b}
.rt-hcol-sub{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-bottom:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;gap:5px;align-items:center}
.rt-hcol-sub.off{opacity:.6}
.rt-hit-row{display:flex;flex-wrap:wrap;align-items:center;gap:2px 7px;font-size:11.5px;padding:4px 7px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);margin-bottom:3px}
/* Assets and content both wrap: long domains, long passwords and long results always wrap instead of being cut off with an ellipsis */
.rt-hit-asset{font-family:ui-monospace,Menlo,monospace;font-weight:600;flex:0 1 auto;max-width:100%;
  overflow-wrap:anywhere;word-break:break-word}
.rt-hit-txt{flex:1 1 100%;color:var(--dsw-alias-label-primary);line-height:1.55;
  white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.rt-hit-txt.none{color:var(--dsw-alias-state-error-primary)}
.rt-hit-row .rt-hit-time{flex:none;margin-left:auto}
/* Accounts we registered or built ourselves: kept as a trace but not scored, and the whole row is dimmed */
.rt-hit-row.self-created{opacity:.72;border-left:3px solid #ef444488}
/* Duplicate accounts / database privileges on the same asset and port: that service is already maxed out, so no score (trace only) */
.rt-hit-row.service-capped{opacity:.72;border-left:3px solid #f59e0b88}
.rt-hit-row.service-capped .rt-hit-idx{background:#f59e0b}
.rt-rep-group{margin-bottom:14px}
.rt-rep-stage{display:flex;align-items:center;gap:8px;padding:7px 10px;margin-bottom:7px;
  background:var(--dsw-alias-bg-layer-2);border-left:4px solid #64748b;border-radius:6px;
  cursor:pointer;outline:none;user-select:none}
.rt-rep-stage:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-rep-stage:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-rep-no{width:20px;height:20px;border-radius:5px;color:#fff;font-size:11px;font-weight:700;flex:none;
  display:inline-flex;align-items:center;justify-content:center}
.rt-rep-stage-name{font-weight:700;font-size:13px}
.rt-rep-stage-n{font-size:11px;color:var(--dsw-alias-label-secondary)}
/* The header must still show at a glance "how many points this stage took", so the score stays on the head */
.rt-rep-pts{font-size:11px;font-weight:600;padding:1px 6px;border-radius:5px;border:1px solid transparent;flex:none}
.rt-rep-body{padding-left:6px}
/* ── Knowledge base (POC/EXP) ──────────────────────────────────── */
.rt-kb-filter{display:flex;align-items:center;gap:7px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
/* Knowledge base category overview: one row of tags; click one to filter by that category */
.rt-kb-cats{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
/* Knowledge base group header (one per group when grouping by category) */
.rt-kb-cat{display:flex;align-items:center;gap:7px;padding:7px 10px;background:var(--dsw-alias-bg-layer-2);
  border-bottom:1px solid var(--dsw-alias-border-l1);position:sticky;top:0;z-index:1}
.rt-kb-cat-name{font-weight:600;font-size:12.5px}
/* Skill availability badge (skill library tab) */
.rt-avail{display:inline-block;padding:0 5px;border-radius:4px;font-size:10.5px;white-space:nowrap;
  border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.rt-avail-available{color:#10b981;border-color:#10b98155;background:#10b9811a}
.rt-avail-broken{color:#ef4444;border-color:#ef444455;background:#ef44441a}
.rt-avail-unknown{color:#94a3b8;border-color:#94a3b855;background:#94a3b81a}
/* Version / update dialog */
.rt-modal{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}
.rt-modal-box{width:min(560px,92vw);max-height:80vh;overflow:auto;background:var(--dsw-alias-bg-layer-1);
  border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px 16px;font-size:12.5px;line-height:1.7;
  box-shadow:0 18px 48px rgba(0,0,0,.35);color:var(--dsw-alias-label-primary)}
.rt-modal-box .rt-kv b{min-width:76px}
.rt-kb-check{display:flex;align-items:center;gap:5px;font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;cursor:pointer}
.rt-kb{border:1px solid var(--dsw-alias-border-l1);border-radius:7px;margin:0 0 8px;overflow:hidden;
  background:var(--dsw-alias-bg-layer-2)}
.rt-kb.open{border-color:var(--dsw-alias-brand-primary)}
.rt-kb-head{display:flex;align-items:center;gap:7px;padding:7px 9px;cursor:pointer;outline:none;flex-wrap:wrap}
.rt-kb-head:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-kb-head:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-kb-title{font-weight:600;font-size:12.5px;overflow-wrap:anywhere}
.rt-kb-kind{font-size:10px;font-weight:700;letter-spacing:.4px;padding:1px 5px;border-radius:4px;
  color:#fff;background:#64748b;flex:none}
.rt-kb-kind.k-exp{background:#ef4444}
.rt-kb-kind.k-poc{background:#f59e0b}
.rt-kb-kind.k-template{background:#8b5cf6}
.rt-kb-kind.k-script{background:#0ea5e9}
.rt-kb-kind.k-payload{background:#10b981}
.rt-kb-sub{font-size:11px;color:var(--dsw-alias-label-secondary);padding:0 9px 7px;overflow-wrap:anywhere}
.rt-kb-body{padding:0 9px 9px}
.rt-kb-actions{display:flex;gap:6px;margin:7px 0}
.rt-kb-body .rt-kv span{overflow-wrap:anywhere;word-break:break-word}
/* Local nuclei template hits: the path must be fully visible (so it can be copied into a command and run as is) */
.rt-kb-tpl{margin-top:12px;border-top:1px dashed var(--dsw-alias-border-l1);padding-top:8px}
.rt-kb-tpl-row{display:flex;align-items:center;gap:7px;font-size:11.5px;padding:3px 7px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);margin-bottom:3px}
.rt-kb-tpl-path{flex:0 1 auto;font-weight:600;overflow-wrap:anywhere}
.rt-kb-tpl-name{flex:1 1 auto;min-width:0;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.rt-md{flex:1;overflow:auto;margin:0;padding:14px 16px;font-family:ui-monospace,Menlo,monospace;font-size:12.5px;
  line-height:1.65;white-space:pre-wrap;word-break:break-word;background:var(--dsw-alias-bg-base)}
.rt-weblink{display:block;font-size:11.5px;margin-top:1px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-shots{margin:8px 0 4px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;
  background:var(--dsw-alias-bg-layer-1)}
.rt-shots-head{display:flex;align-items:baseline;gap:8px;font-size:11.5px;margin-bottom:6px}
.rt-shots-n{color:var(--dsw-alias-label-secondary)}
.rt-shot-row{display:flex;gap:8px;flex-wrap:wrap}
.rt-shot{display:flex;flex-direction:column;gap:3px;max-width:220px}
.rt-shot-thumb{border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:#0b1020;
  object-fit:contain;display:block;width:auto;max-width:216px}
.rt-shot-loading{display:flex;align-items:center;justify-content:center;width:150px;font-size:11px;
  color:var(--dsw-alias-label-secondary)}
.rt-shot-cap{display:flex;align-items:center;gap:5px;font-size:10.5px;overflow-wrap:anywhere}
.rt-shot-label{color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px}
.rt-shot-zoom{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:10px;cursor:zoom-out;padding:18px}
.rt-shot-zoom img{max-width:96vw;max-height:86vh;border-radius:6px;box-shadow:0 18px 48px rgba(0,0,0,.5)}
.rt-shot-zoom-cap{color:#e5e7eb;font-size:12px;text-align:center;max-width:90vw;overflow-wrap:anywhere}`; /* ---------------------------------------------------------- Bridge and state */
  /** Whether we are inside the standalone "Full Browse" window (URL hash marker; the same UI code is reused). */
  const isFullWindow = () => {
    try {
      return String(window.location.hash || "") === "#redteam-full";
    } catch {
      return false;
    }
  };

  const api = (req) =>
    fetch(apiUrl("/redteam/api"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(req.op === "ordinaryInstall" || req.op === "manageEngagements"
          ? { "x-purge-action": req.op }
          : {}),
      },
      body: JSON.stringify(req),
    }).then(async (res) => {
      const text = await res.text().catch(() => "");
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        return {
          ok: false,
          error: res.status + " non-json: " + String(text).slice(0, 120),
        };
      }
      if (!res.ok) {
        return Object.assign({}, data || {}, {
          ok: false,
          error:
            (data && (data.error || data.message)) ||
            res.status + " " + res.statusText,
        });
      }
      return data;
    });

  let ui = { open: true, tab: "assets" };
  const subs = new Set();
  const setUI = (patch) => {
    ui = Object.assign({}, ui, patch);
    const snap = Object.assign({}, ui);
    for (const f of Array.from(subs)) {
      try {
        f(snap);
      } catch {
        /* ignore subscriber errors */
      }
    }
  };
  /* Kept for export. Panel sizing is written only onto its own element; the official frame width is no longer touched. */
  let dockWidthTag = null;
  const setDockWidth = () => {};
  const useUI = () => {
    const [st, setSt] = React.useState(() => Object.assign({}, ui));
    React.useEffect(() => {
      const f = (snap) => setSt(Object.assign({}, snap || ui));
      subs.add(f);
      setSt(Object.assign({}, ui));
      return () => {
        subs.delete(f);
      };
    }, []);
    return st;
  };

  /* Knowledge base categories (identical to POC_CATEGORIES in core.js; the panel groups by them) */
  const POC_CAT_NAME = {
    rce: "Remote command execution",
    deserialization: "Deserialization",
    "file-upload": "File upload getshell",
    sqli: "SQL injection",
    unauthorized: "Unauthorized access",
    "auth-bypass": "Auth bypass / broken access control",
    "weak-password": "Weak password / brute force",
    ssrf: "SSRF",
    xxe: "XXE",
    "path-traversal": "Path traversal / arbitrary file read",
    "info-leak": "Information disclosure",
    privesc: "Privilege escalation / lateral",
    tunnel: "Tunnel / proxy",
    other: "Other",
  };
  const POC_CAT_ORDER = Object.keys(POC_CAT_NAME);
  /* Role code -> label (reports and the knowledge base both have to mark "who found it") */
  const ROLE_LABEL = {
    plan: "Main session (commander)",
    recon: "Recon",
    assess: "Asset inventory",
    "vuln-scan": "Vulnerability discovery",
    exploit: "Exploitation",
    internal: "Internal network penetration",
  };

  const fmt = (s) => (s ? String(s).replace("T", " ").slice(0, 16) : "—");
  const shotCache = new Map();
  const shotLoading = new Map();
  const shotSrc = (eng, id) => shotCache.get(eng + ":" + id) || null;
  const loadShot = (eng, id) => {
    const key = eng + ":" + id;
    if (shotCache.has(key) || shotLoading.has(key)) return;
    const p = api({ op: "shotData", engagement: eng, id: id })
      .then((r) => {
        shotCache.set(
          key,
          r && r.base64
            ? "data:" + (r.mime || "image/png") + ";base64," + r.base64
            : "",
        );
        shotLoading.delete(key);
        const snap = Object.assign({}, ui);
        for (const f of Array.from(subs)) {
          try {
            f(snap);
          } catch {
            /* ignore subscriber errors */
          }
        }
      })
      .catch(() => {
        shotLoading.delete(key);
      });
    shotLoading.set(key, p);
  };
  const SHOT_KIND = {
    screenshot: "On-site screenshot",
    card: "Evidence excerpt generated from records",
  };
  const ShotImage = ({ eng, shot, height }) => {
    const [zoom, setZoom] = React.useState(false);
    const src = shotSrc(eng, shot.id);
    if (src === null) {
      loadShot(eng, shot.id);
    }
    const card = shot.kind === "card";
    return h(
      "div",
      { className: "rt-shot" },
      src === null
        ? h(
            "div",
            {
              className: "rt-shot-thumb rt-shot-loading",
              style: { height: (height || 96) + "px" },
            },
            "Loading...",
          )
        : h("img", {
            className: "rt-shot-thumb",
            src: src,
            alt: shot.label || "Evidence " + shot.id,
            style: { height: (height || 96) + "px", cursor: "zoom-in" },
            onClick: () => setZoom(true),
          }),
      h(
        "div",
        { className: "rt-shot-cap" },
        h(
          "span",
          {
            className: "rt-tag " + (card ? "rt-tag-warn" : "rt-tag-live"),
            title: card
              ? "Evidence excerpt generated from that day's records, not an on-site screenshot -- the report flags it the same way"
              : "On-site screenshot",
          },
          SHOT_KIND[shot.kind] || shot.kind || "Evidence",
        ),
        h(
          "span",
          { className: "rt-shot-label", title: shot.label || shot.note || "" },
          shot.label || shot.target || "#" + shot.id,
        ),
      ),
      zoom
        ? h(
            "div",
            { className: "rt-shot-zoom", onClick: () => setZoom(false) },
            h("img", { src: src, alt: shot.label || "" }),
            h(
              "div",
              { className: "rt-shot-zoom-cap" },
              (shot.label || shot.target || "") +
                (card
                  ? "  ·  generated from that day's records (not an on-site screenshot)"
                  : "") +
                (shot.captured_at ? "  ·  " + fmt(shot.captured_at) : "") +
                "  ·  click anywhere to close",
            ),
          )
        : null,
    );
  };
  const ShotStrip = ({ eng, shots, total, title }) => {
    const list = shots || [];
    if (list.length === 0) return null;
    return h(
      "div",
      { className: "rt-shots" },
      h(
        "div",
        { className: "rt-shots-head" },
        h("b", null, title || "Evidence screenshots"),
        h(
          "span",
          { className: "rt-shots-n" },
          "Showing " +
            list.length +
            " shots" +
            (total && total > list.length
              ? " (" +
                total +
                " in total for this score item, representative images shown)"
              : ""),
        ),
      ),
      h(
        "div",
        { className: "rt-shot-row" },
        list.map((sh) =>
          h(ShotImage, { key: "sh" + sh.id, eng: eng, shot: sh }),
        ),
      ),
    );
  };
  /** Finding time keeps only "month-day hour:min" in the list: the row is tight on width, so the full timestamp goes into the hover tooltip */
  const fmtShort = (s) => {
    const t = String(s || "").replace("T", " ");
    return t.length >= 16 ? t.slice(5, 16) : t || "—";
  };
  const provLabel = (p) =>
    p === "passive" ? "Passive" : p === "active" ? "Active" : "Unknown";

  /**
   * Adds keyboard reachability to elements that are "clickable but not a <button>", returning an object you can spread straight into props.
   *
   * Why this exists: the panel uses div/span as buttons all over the place (table rows, tabs, conclusion rows, C-segment entries...),
   * and they answer to the mouse while being completely unreachable by keyboard -- 16 of these elements used to be hand-written,
   * each in a slightly different way (some only had a role, some missed the Space key).
   * Unified into one factory, a new clickable element only needs `...clickable(fn, { label })` to get the full semantics.
   *
   * Note: do **not** use this to wrap a real `<button>` (native buttons carry all of that semantics already).
   * @param onActivate - activation callback (mouse click / Enter / Space all go through it).
   * @param options - `{ label?, expanded? }`: label goes into aria-label, expanded into aria-expanded.
   * @returns props fragment: role / tabIndex / onClick / onKeyDown / aria-*
   */
  const clickable = (onActivate, options = {}) => {
    const props = {
      role: "button",
      tabIndex: 0,
      onClick: onActivate,
      onKeyDown: (e) => {
        /* Enter and Space are the standard activation keys for a button; Space must also stop the page from scrolling */
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate(e);
        }
      },
    };
    if (options.label !== undefined)
      props["aria-label"] = String(options.label);
    if (options.expanded !== undefined)
      props["aria-expanded"] = options.expanded ? "true" : "false";
    return props;
  };

  /**
   * Copies text to the clipboard and **returns whether it really worked**.
   *
   * The clipboard API returns a rejected Promise in insecure contexts (http + non-localhost), when the page loses
   * focus, or when permission is denied -- a synchronous try/catch cannot see that, so the UI would say "copied" while the clipboard is empty.
   * This awaits the real result and falls back to execCommand('copy') when unavailable (still works in old browsers / insecure contexts).
   * @param text - the text to copy.
   * @returns Promise<boolean>
   */
  const copyText = async (text) => {
    const value = text === undefined || text === null ? "" : String(text);
    if (value === "") return false;
    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (e) {
      /* fall through to the fallback below */
    }
    /* Fallback: a temporary textarea + execCommand -- the only thing still available in an insecure context */
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const okFlag = document.execCommand("copy");
      document.body.removeChild(ta);
      return okFlag === true;
    } catch (e) {
      return false;
    }
  };

  /**
   * Copies and gives **honest** UI feedback (the same wording for success and failure).
   * @param text - the text to copy.
   * @param label - the name shown in the success message.
   * @param onResult - optional callback: `(ok, message) => void`; when omitted, returns Promise<boolean>.
   */
  const copyWithFeedback = async (text, label, onResult) => {
    const okFlag = await copyText(text);
    const message = okFlag
      ? "Copied: " + label
      : "Copy failed (the browser did not grant clipboard access) -- select the text and copy it manually";
    if (typeof onResult === "function") onResult(okFlag, message);
    return okFlag;
  };

  function ProvTag(props) {
    if (!props.p) return h("span", { className: "rt-tag" }, "Unknown");
    return h(
      "span",
      { className: "rt-tag rt-tag-" + props.p },
      provLabel(props.p),
    );
  }

  const TEST_LABEL = {
    untested: "Untested",
    testing: "In test",
    tested: "Tested",
    blocked: "Banned",
    abandoned: "Abandoned",
    no_surface: "No attack surface",
  };
  const PRI_LABEL = { high: "High", medium: "Medium", low: "Low" };

  /** Asset attackability badge. */
  function PriTag(props) {
    if (!props.p) return h("span", { className: "rt-tag" }, "Unrated");
    return h(
      "span",
      { className: "rt-pri rt-pri-" + props.p, title: props.title || "" },
      PRI_LABEL[props.p] || props.p,
    );
  }

  /** Asset test status badge. */
  function TestTag(props) {
    const st = props.s || "untested";
    return h(
      "span",
      { className: "rt-test rt-test-" + st },
      TEST_LABEL[st] || st,
    );
  }

  /* ---------------------------------------------------------- Asset mapping */
  function AssetsTab(props) {
    const eng = props.engagement;
    const snapshot = props.snapshot;
    const refreshKey = props.refreshKey || 0;
    const onRefresh = props.onRefresh;
    const [view, setView] = React.useState("list");
    const [cidr, setCidr] = React.useState(null);
    const [q, setQ] = React.useState("");
    const [qApplied, setQApplied] = React.useState("");
    const [service, setService] = React.useState("");
    const [port, setPort] = React.useState("");
    const [prov, setProv] = React.useState("");
    const [testStatus, setTestStatus] = React.useState("");
    const [priority, setPriority] = React.useState("");
    const [scope, setScope] = React.useState("");
    const [assetState, setAssetState] = React.useState("");
    const [sort, setSort] = React.useState("priority");
    const [showAll, setShowAll] = React.useState(null);
    const [state, setState] = React.useState({
      loading: false,
      error: null,
      total: 0,
      items: [],
    });
    const [domains, setDomains] = React.useState(null);
    const [web, setWeb] = React.useState(null);
    const [openId, setOpenId] = React.useState(null);
    const [detail, setDetail] = React.useState(null);
    /* The two left-hand groups "external C segment / internal C segment" collapse independently, and the state is remembered per target */
    const sideCollapse = useCollapse("assets-side:" + eng);
    const seq = React.useRef(0);
    const onData = props.onData;

    React.useEffect(() => {
      if (!eng) return;
      const my = ++seq.current;
      setState((s) => Object.assign({}, s, { loading: true, error: null }));
      api({
        op: "assets",
        engagement: eng,
        cidr: cidr || undefined,
        q: qApplied || undefined,
        service: service || undefined,
        port: port || undefined,
        provenance: prov || undefined,
        test_status: testStatus || undefined,
        priority: priority || undefined,
        scope: scope || undefined,
        state: assetState || undefined,
        sort: sort,
        limit: 400,
      }).then(
        (r) => {
          if (my !== seq.current) return;
          if (!r || r.ok === false) {
            setState({
              loading: false,
              error: (r && r.error) || "Query failed",
              total: 0,
              items: [],
            });
            return;
          }
          setState({
            loading: false,
            error: null,
            total: r.total,
            items: r.items || [],
          });
          /* C segments/stats may have grown with this round of collection: make the outer layer refetch a snapshot so the left-hand grouping updates immediately */
          if (onData) onData();
        },
        (e) => {
          if (my === seq.current)
            setState({
              loading: false,
              error: String((e && e.message) || e),
              total: 0,
              items: [],
            });
        },
      );
    }, [
      eng,
      cidr,
      qApplied,
      service,
      port,
      prov,
      testStatus,
      priority,
      scope,
      assetState,
      sort,
      refreshKey,
    ]);

    React.useEffect(() => {
      if (!eng || view !== "domain") return;
      setDomains(null);
      api({ op: "domains", engagement: eng, cidr: cidr || undefined }).then(
        (r) => setDomains((r && r.items) || []),
        () => setDomains([]),
      );
    }, [eng, view, cidr, refreshKey]);

    React.useEffect(() => {
      if (!eng || view !== "web") return;
      setWeb(null);
      api({ op: "web", engagement: eng, cidr: cidr || undefined }).then(
        (r) => setWeb((r && r.items) || []),
        () => setWeb([]),
      );
    }, [eng, view, cidr, refreshKey]);

    const toggleRow = (id) => {
      if (openId === id) {
        setOpenId(null);
        setDetail(null);
        return;
      }
      setOpenId(id);
      setDetail(null);
      api({ op: "asset", engagement: eng, id: id }).then(
        (r) => {
          if (r && r.ok && r.asset) setDetail(r.asset);
        },
        () => {},
      );
    };

    const segs = (snapshot && snapshot.segments) || [];

    const sideChildren = [];
    sideChildren.push(
      h(
        "div",
        Object.assign(
          {
            key: "all",
            className:
              "rt-seg" + (cidr === null && view !== "testing" ? " on" : ""),
          },
          clickable(
            () => {
              setView("list");
              setCidr(null);
            },
            {
              label: "All C segments",
              expanded: cidr === null && view !== "testing",
            },
          ),
        ),
        h("div", { className: "rt-seg-cidr" }, "All C segments"),
        h("div", { className: "rt-seg-meta" }, segs.length + " segments"),
      ),
    );
    sideChildren.push(
      h(
        "div",
        Object.assign(
          {
            key: "testing",
            className: "rt-seg" + (view === "testing" ? " on" : ""),
            title:
              "Scans / probes currently running, with progress (auto-refresh every 5s)",
          },
          clickable(
            () => {
              setView("testing");
              setCidr(null);
            },
            { label: "Current test", expanded: view === "testing" },
          ),
        ),
        h(
          "div",
          {
            className: "rt-seg-cidr",
            style: { display: "flex", alignItems: "baseline", gap: 5 },
          },
          h(
            "span",
            {
              className: "rt-scope rt-scope-testing",
              title: "Current test (neither internal nor external)",
            },
            "T",
          ),
          h("span", { style: { flex: 1 } }, "Current test"),
        ),
        h(
          "div",
          { className: "rt-seg-meta" },
          "Scans and probes currently running",
        ),
      ),
    );
    /* C segments grouped by scope: external first (internet-reachable, usually the way in), then internal (only visible once you are inside) */
    const segBlock = (title, list, kind) => {
      /* The external / internal groups each collapse independently (state remembered per target); expanded by default */
      const open = sideCollapse.isOpen("scope:" + kind, true);
      const toggle = sideCollapse.toggle("scope:" + kind, true);
      const out = [
        h(
          "div",
          {
            key: "h" + kind,
            className: "rt-sidehead rt-sidehead-btn",
            role: "button",
            tabIndex: 0,
            "aria-expanded": open ? "true" : "false",
            title:
              (open ? "Collapse this group" : "Expand this group") +
              " (and switch back to the asset list)",
            onClick: () => {
              setView("list");
              toggle();
            },
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setView("list");
                toggle(e);
              }
            },
          },
          h("span", { className: "rt-sec-caret" }, open ? "▾" : "▸"),
          h(
            "span",
            { className: "rt-scope rt-scope-" + kind },
            kind === "internal" ? "Internal" : "External",
          ),
          h("span", null, title + " · " + list.length + " C segments"),
          h("span", { className: "rt-spacer" }),
          h(
            "span",
            { style: { fontWeight: 400 } },
            list.reduce((n, x) => n + (x.assets || 0), 0) + " assets",
          ),
        ),
      ];
      if (!open) return out;
      for (const s of list) {
        /* One row per C segment: just the segment and its asset count (ports no longer take space; ownership and liveness go into the tooltip) */
        out.push(
          h(
            "div",
            Object.assign(
              {
                key: s.cidr,
                className: "rt-seg" + (cidr === s.cidr ? " on" : ""),
                title:
                  (s.org || "Unknown owner") +
                  " · live " +
                  (s.live || 0) +
                  "/" +
                  (s.assets || 0) +
                  " hosts",
              },
              clickable(
                () => {
                  setView("list");
                  setCidr(s.cidr);
                },
                {
                  label: "Filter C segment " + s.cidr,
                  expanded: cidr === s.cidr && view !== "testing",
                },
              ),
            ),
            h(
              "div",
              {
                className: "rt-seg-cidr",
                style: { display: "flex", alignItems: "baseline", gap: 5 },
              },
              h(
                "span",
                { className: "rt-scope rt-scope-" + kind },
                kind === "internal" ? "I" : "E",
              ),
              h("span", { style: { flex: 1 } }, s.cidr),
              h(
                "span",
                {
                  className: "rt-seg-meta",
                  style: { margin: 0, whiteSpace: "nowrap" },
                },
                s.assets + " hosts",
              ),
            ),
          ),
        );
      }
      return out;
    };
    const segExternal = segs.filter((x) => x.scope !== "internal");
    const segInternal = segs.filter((x) => x.scope === "internal");
    if (segExternal.length)
      sideChildren.push(
        ...segBlock("External assets", segExternal, "external"),
      );
    if (segInternal.length)
      sideChildren.push(
        ...segBlock("Internal assets", segInternal, "internal"),
      );
    const side = h("div", { className: "rt-side" }, sideChildren);

    const toolbar = h(
      "div",
      { className: "rt-toolbar" },
      h("input", {
        className: "rt-input",
        style: { flex: "1 1 150px" },
        placeholder: "Search IP / domain / fingerprint (Enter)",
        value: q,
        onChange: (e) => setQ(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter") setQApplied(q);
        },
      }),
      h(
        "button",
        { className: "rt-btn", onClick: () => setQApplied(q) },
        "Search",
      ),
      h("input", {
        className: "rt-input",
        style: { width: "78px" },
        placeholder: "Service",
        value: service,
        onChange: (e) => setService(e.target.value),
      }),
      h("input", {
        className: "rt-input",
        style: { width: "60px" },
        placeholder: "Port",
        value: port,
        onChange: (e) => setPort(e.target.value),
      }),
      h(
        "select",
        {
          className: "rt-input",
          value: scope,
          onChange: (e) => setScope(e.target.value),
        },
        h("option", { value: "" }, "Any scope"),
        h("option", { value: "external" }, "External assets only"),
        h("option", { value: "internal" }, "Internal assets only"),
      ),
      h(
        "select",
        {
          className: "rt-input",
          value: prov,
          onChange: (e) => setProv(e.target.value),
          title:
            "Filter by port provenance (no longer shown as its own column; visible in the detail view)",
        },
        h("option", { value: "" }, "Any provenance"),
        h("option", { value: "passive" }, "Passive only"),
        h("option", { value: "active" }, "Active only"),
      ),
      h(
        "select",
        {
          className: "rt-input",
          value: priority,
          onChange: (e) => setPriority(e.target.value),
        },
        h("option", { value: "" }, "Any attackability"),
        h("option", { value: "high" }, "Easy (high)"),
        h("option", { value: "medium" }, "Moderate (medium)"),
        h("option", { value: "low" }, "Hard (low)"),
      ),
      h(
        "select",
        {
          className: "rt-input",
          value: testStatus,
          onChange: (e) => setTestStatus(e.target.value),
        },
        h("option", { value: "" }, "Any test status"),
        h("option", { value: "untested" }, "Untested"),
        h("option", { value: "testing" }, "In test"),
        h("option", { value: "tested" }, "Tested"),
        h("option", { value: "blocked" }, "Banned"),
        h("option", { value: "abandoned" }, "Abandoned"),
        h("option", { value: "no_surface" }, "No attack surface"),
      ),
      h("div", { className: "rt-spacer" }),
      h(
        "button",
        {
          className: "rt-btn",
          title: "Re-fetch the snapshot and the data for the current view",
          onClick: () => {
            if (onRefresh) onRefresh();
          },
        },
        "Refresh",
      ),
      h(
        "button",
        {
          className: "rt-btn" + (view === "list" ? " rt-btn-primary" : ""),
          onClick: () => setView("list"),
        },
        "List",
      ),
      h(
        "button",
        {
          className: "rt-btn" + (view === "timeline" ? " rt-btn-primary" : ""),
          title:
            "View assets by discovery time (when it was found, how much came in on which day)",
          onClick: () => setView("timeline"),
        },
        "Discovered",
      ),
      h(
        "button",
        {
          className: "rt-btn" + (view === "domain" ? " rt-btn-primary" : ""),
          onClick: () => setView("domain"),
        },
        "Domains",
      ),
      h(
        "button",
        {
          className: "rt-btn" + (view === "web" ? " rt-btn-primary" : ""),
          onClick: () => setView("web"),
        },
        "Web",
      ),
    );

    /* ── Conclusion row: the whole inventory on one screen, and every number is a filter ───────────────────── */
    const tests = (snapshot && snapshot.tests) || {};
    const snapStats = (snapshot && snapshot.stats) || {};
    const noFilter =
      !testStatus && !priority && !scope && !prov && !assetState && !cidr;
    const conclItem = (key, label, value, active, onClick) =>
      h(
        "span",
        Object.assign(
          {
            key: key,
            className: "rt-concl-i" + (active ? " on" : ""),
            title: "Click to filter / click again to clear",
          },
          clickable(onClick, {
            label: 'Filter by "' + label + '" (' + (value || 0) + ")",
            expanded: active,
          }),
        ),
        h("b", null, String(value || 0)),
        h("span", null, label),
      );
    const toggleTest = (v) => {
      setTestStatus((cur) => (cur === v ? "" : v));
      setAssetState("");
    };
    const conclusion = h(
      "div",
      { className: "rt-concl" },
      conclItem("all", "assets", snapStats.assets, noFilter, () => {
        setTestStatus("");
        setPriority("");
        setScope("");
        setProv("");
        setAssetState("");
        setCidr(null);
      }),
      conclItem(
        "live",
        "Live",
        snapStats.liveAssets,
        assetState === "live",
        () => {
          setAssetState((v) => (v === "live" ? "" : "live"));
          setTestStatus("");
        },
      ),
      conclItem(
        "untested",
        "Pending",
        tests.untested,
        testStatus === "untested",
        () => toggleTest("untested"),
      ),
      conclItem(
        "testing",
        "In test",
        tests.testing,
        testStatus === "testing",
        () => toggleTest("testing"),
      ),
      conclItem("tested", "Tested", tests.tested, testStatus === "tested", () =>
        toggleTest("tested"),
      ),
      conclItem(
        "giveup",
        "Given up",
        (tests.abandoned || 0) + (tests.blocked || 0),
        testStatus === "abandoned,blocked",
        () => toggleTest("abandoned,blocked"),
      ),
      h("div", { className: "rt-spacer" }),
      h(
        "select",
        {
          className: "rt-input",
          value: sort,
          onChange: (e) => setSort(e.target.value),
          title: "How the list is sorted",
        },
        h("option", { value: "priority" }, "Sort: attackability first"),
        h("option", { value: "todo" }, "Sort: pending first"),
        h(
          "option",
          { value: "discovered" },
          "Sort: most recently discovered first",
        ),
        h("option", { value: "ports" }, "Sort: most ports first"),
        h("option", { value: "ip" }, "Sort: by IP"),
      ),
    );

    const head = h(
      "div",
      { className: "rt-row head" },
      h("span", null, "IP"),
      h("span", null, "Ease"),
      h("span", null, "Test status"),
      h("span", null, "Open ports / services"),
      h("span", null, "Fingerprint"),
    );

    const rowNodes = [];
    for (const it of state.items) {
      const openPorts = it.ports.filter((p) => p.state === "open");
      const portText =
        openPorts
          .map((p) => p.port + (p.service ? "/" + p.service : ""))
          .join(", ") || "—";
      const fpText =
        it.fingerprints
          .map((f) =>
            [f.vendor, f.product, f.version].filter(Boolean).join(" "),
          )
          .join(" / ") || "—";
      /* At most 3 ports are listed, the rest become +N; active/passive provenance no longer takes a column and goes into the detail view */
      const shownPorts = openPorts
        .slice(0, 3)
        .map((p) => p.port + (p.service ? "/" + p.service : ""))
        .join(", ");
      const morePorts =
        openPorts.length > 3 ? " +" + (openPorts.length - 3) : "";
      rowNodes.push(
        h(
          "div",
          Object.assign(
            {
              key: "r" + it.id,
              className: "rt-row",
            },
            clickable(() => toggleRow(it.id), {
              label: "Expand asset " + it.ip,
              expanded: openId === it.id,
            }),
          ),
          h(
            "span",
            {
              className: "rt-mono",
              style: {
                display: "flex",
                alignItems: "baseline",
                gap: 4,
                flexWrap: "wrap",
              },
            },
            h(
              "span",
              {
                className:
                  "rt-scope rt-scope-" +
                  (it.scope === "internal" ? "internal" : "external"),
              },
              it.scope === "internal" ? "I" : "E",
            ),
            h("span", {
              title: it.state === "live" ? "Live" : String(it.state),
              style: {
                width: 7,
                height: 7,
                borderRadius: "50%",
                flex: "none",
                marginTop: 4,
                background: it.state === "live" ? "#10b981" : "#94a3b8",
              },
            }),
            h(
              "span",
              { style: { overflow: "hidden", textOverflow: "ellipsis" } },
              it.ip,
            ),
            /* Discovery time sits on a second line under the IP: the IP column is narrow, so no extra column is opened (any width change would force the whole table to be retuned) */
            h(
              "span",
              {
                style: {
                  fontSize: 10.5,
                  color: "var(--dsw-alias-label-secondary)",
                  whiteSpace: "nowrap",
                },
                title:
                  "Discovered: " +
                  (it.discovered_at ? fmt(it.discovered_at) : "not recorded") +
                  (it.last_seen
                    ? "\nLast collected: " + fmt(it.last_seen)
                    : ""),
              },
              it.discovered_at
                ? fmtShort(it.discovered_at)
                : "Discovery time unknown",
            ),
          ),
          h(
            "span",
            null,
            h(PriTag, { p: it.priority, title: it.potential || "" }),
          ),
          h(
            "span",
            null,
            h(TestTag, { s: it.test_status }),
            it.blocked_count
              ? h(
                  "span",
                  {
                    className: "rt-tag",
                    style: {
                      color: "#ef4444",
                      borderColor: "#ef444455",
                      marginLeft: 4,
                    },
                  },
                  "Banned " + it.blocked_count,
                )
              : null,
          ),
          h("span", { title: portText }, (shownPorts || "—") + morePorts),
          h(
            "span",
            { title: fpText },
            fpText.length > 30 ? fpText.slice(0, 30) + "…" : fpText,
          ),
        ),
      );

      if (openId !== it.id) continue;
      const d = detail && detail.id === it.id ? detail : null;
      const portRows = [];
      const fpRows = [];
      const obsRows = [];
      if (d) {
        for (const p of d.ports || []) {
          if (p.state !== "open") continue;
          portRows.push(
            h(
              "div",
              { key: "p" + p.port, className: "rt-kv" },
              h("b", { className: "rt-mono" }, p.port + "/" + p.proto),
              h(
                "span",
                null,
                [p.service, p.product, p.version].filter(Boolean).join(" ") ||
                  "Unknown service",
              ),
              p.url
                ? h(
                    "a",
                    {
                      className: "rt-link",
                      href: p.url,
                      target: "_blank",
                      rel: "noreferrer",
                      title: p.url,
                    },
                    p.title ? p.title : p.url,
                  )
                : null,
              h(ProvTag, { p: p.provenance }),
            ),
          );
        }
        for (const f of d.fingerprints || []) {
          fpRows.push(
            h(
              "div",
              {
                key:
                  "f" +
                  (f.product || "") +
                  (f.version || "") +
                  (f.evidence || ""),
                className: "rt-kv",
              },
              h("b", null, f.category || "—"),
              h(
                "span",
                null,
                [f.vendor, f.product, f.version].filter(Boolean).join(" ") +
                  (f.evidence ? " (" + f.evidence + ")" : ""),
              ),
              h(ProvTag, { p: f.provenance }),
            ),
          );
        }
        for (const o of (d.observations || []).slice(0, 8)) {
          obsRows.push(
            h(
              "div",
              {
                key:
                  "o" +
                  (o.attr || "") +
                  (o.value || "") +
                  (o.collected_at || ""),
                className: "rt-kv",
              },
              h("b", null, o.attr || "—"),
              h(
                "span",
                null,
                (o.value || "") +
                  " · " +
                  (o.tool || "unknown tool") +
                  " · " +
                  fmt(o.collected_at),
              ),
              h(ProvTag, { p: o.provenance }),
            ),
          );
        }
      }
      /* The detail view has three levels: 3 must-read rows, then traceability, raw records and full notes only after "expand all" */
      const all = showAll === it.id;
      const noteLines =
        d && d.test_notes ? d.test_notes.split("\n").filter(Boolean) : [];
      const inner = d
        ? h(
            "div",
            null,
            /* the three must-read rows */
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Test"),
              h(
                "span",
                null,
                h(TestTag, { s: d.test_status }),
                d.blocked_count
                  ? h(
                      "span",
                      {
                        className: "rt-tag",
                        style: {
                          marginLeft: 6,
                          color: "#ef4444",
                          borderColor: "#ef444455",
                        },
                      },
                      "Banned " + d.blocked_count + " times",
                    )
                  : null,
                h(
                  "span",
                  {
                    style: {
                      marginLeft: 8,
                      color: "var(--dsw-alias-label-secondary)",
                    },
                  },
                  (d.test_updated_at
                    ? fmt(d.test_updated_at)
                    : "never tested") +
                    (d.test_updated_by ? " · " + d.test_updated_by : ""),
                ),
              ),
            ),
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Attackability"),
              h(
                "span",
                null,
                h(PriTag, { p: d.priority }),
                h(
                  "span",
                  { style: { marginLeft: 8 } },
                  d.potential || "not assessed",
                ),
                d.assess_reason
                  ? h(
                      "span",
                      {
                        style: {
                          marginLeft: 8,
                          color: "var(--dsw-alias-label-secondary)",
                        },
                      },
                      d.assess_reason,
                    )
                  : null,
              ),
            ),
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Attack surface"),
              h(
                "span",
                null,
                d.test_surface ||
                  (portRows.length
                    ? "not recorded (see open ports below)"
                    : "no open ports"),
                d.scope
                  ? h(
                      "span",
                      {
                        className:
                          "rt-scope rt-scope-" +
                          (d.scope === "internal" ? "internal" : "external"),
                        style: { marginLeft: 8 },
                      },
                      d.scope === "internal"
                        ? "Internal asset"
                        : "External asset",
                    )
                  : null,
              ),
            ),
            h(
              "span",
              Object.assign(
                { className: "rt-more" },
                clickable(() => setShowAll(all ? null : it.id), {
                  label: all
                    ? "Collapse asset details"
                    : "Expand asset details",
                  expanded: all,
                }),
              ),
              all
                ? "Collapse all ▲"
                : "Expand all (ports · fingerprints · collection trace · test records) ▼",
            ),
            all
              ? h(
                  "div",
                  null,
                  h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Hostname"),
                    h(
                      "span",
                      null,
                      (d.names || []).map((n) => n.name).join(", ") || "—",
                    ),
                  ),
                  h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Discovered"),
                    h(
                      "span",
                      {
                        title:
                          'the moment this asset first entered the asset library (repeat collection only refreshes "last collected")',
                      },
                      fmt(d.discovered_at),
                    ),
                    h(
                      "b",
                      { style: { minWidth: 0, marginLeft: 8 } },
                      "Last collected",
                    ),
                    h("span", null, fmt(d.last_seen)),
                    h(
                      "b",
                      { style: { minWidth: 0, marginLeft: 8 } },
                      "First seen by data source",
                    ),
                    h("span", null, fmt(d.first_seen)),
                  ),
                  h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "C segment"),
                    h("span", null, d.segment_cidr),
                  ),
                  h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Attackability"),
                    h(
                      "span",
                      null,
                      (d.priority || "not assessed") +
                        (d.potential ? " · expected: " + d.potential : "") +
                        (d.assess_reason
                          ? " · basis: " + d.assess_reason
                          : "") +
                        (d.assessed_at ? " (" + fmt(d.assessed_at) + ")" : ""),
                    ),
                  ),
                  h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Provenance"),
                    h(
                      "span",
                      null,
                      "Passive ports " +
                        (d.passive || 0) +
                        " · active ports " +
                        (d.active || 0),
                    ),
                  ),
                  h(
                    "div",
                    { style: { margin: "6px 0 3px", fontWeight: 600 } },
                    "Open ports / services",
                  ),
                  h("div", null, portRows.length ? portRows : "—"),
                  h(
                    "div",
                    { style: { margin: "6px 0 3px", fontWeight: 600 } },
                    "Fingerprints",
                  ),
                  h("div", null, fpRows.length ? fpRows : "—"),
                  noteLines.length
                    ? h(Clip, {
                        key: "notes",
                        label: "Test records (" + noteLines.length + ")",
                        text: noteLines.join("\n"),
                      })
                    : null,
                  h(
                    "div",
                    { style: { margin: "6px 0 3px", fontWeight: 600 } },
                    "Collection trace (latest 8)",
                  ),
                  h("div", null, obsRows.length ? obsRows : "—"),
                )
              : null,
          )
        : h("div", null, "Loading...");
      rowNodes.push(
        h(
          "div",
          {
            key: "d" + it.id,
            className: "rt-row",
            style: { cursor: "default", gridTemplateColumns: "1fr" },
          },
          h("div", { className: "rt-expand" }, inner),
        ),
      );
    }

    const listPane = h(
      "div",
      { className: "rt-table" },
      head,
      rowNodes,
      !state.loading && !state.items.length
        ? h("div", { className: "rt-empty" }, "No matching assets")
        : null,
    );

    /* Domain dimension: domain -> related assets */
    const domainPane = h(
      "div",
      { className: "rt-table" },
      domains === null
        ? h("div", { className: "rt-empty" }, "Loading...")
        : domains.length
          ? domains.map((g) =>
              h(
                "div",
                { key: g.domain },
                h(
                  "div",
                  {
                    className: "rt-section",
                    style: { padding: "8px 10px 4px" },
                  },
                  h(
                    "a",
                    {
                      className: "rt-link",
                      href: "http://" + g.domain,
                      target: "_blank",
                      rel: "noreferrer",
                    },
                    g.domain,
                  ),
                  h(
                    "span",
                    { className: "rt-tag", style: { marginLeft: 8 } },
                    g.count + " assets",
                  ),
                ),
                g.assets.map((a) =>
                  h(
                    "div",
                    {
                      key: String(g.domain) + "\u0000" + a.id + "\u0000" + a.ip,
                      className: "rt-row",
                      style: {
                        gridTemplateColumns: "150px 130px 70px 1fr",
                        cursor: "pointer",
                      },
                      onClick: () => {
                        setView("list");
                        setQ("");
                        setQApplied(a.ip);
                      },
                    },
                    h("span", { className: "rt-mono" }, a.ip),
                    h("span", { className: "rt-mono" }, a.segment),
                    h(
                      "span",
                      null,
                      h(
                        "span",
                        {
                          className:
                            "rt-tag rt-tag-" +
                            (a.state === "live" ? "live" : "dead"),
                        },
                        a.state === "live" ? "Live" : a.state,
                      ),
                    ),
                    h(
                      "span",
                      {
                        style: {
                          fontSize: 11,
                          color: "var(--dsw-alias-label-secondary)",
                        },
                      },
                      (a.names || []).join(", "),
                    ),
                  ),
                ),
              ),
            )
          : h(
              "div",
              { className: "rt-empty" },
              cidr
                ? 'No domains under this C segment (switch to "All C segments" to see everything)'
                : "No domain data yet (domains are written during the recon stage)",
            ),
    );

    /* Web assets: title plus a clickable URL */
    const webPane = h(
      "div",
      { className: "rt-table" },
      h(
        "div",
        {
          className: "rt-row head",
          style: { gridTemplateColumns: "1.6fr 1.2fr 130px 110px" },
        },
        h("span", null, "URL (clickable)"),
        h("span", null, "Title"),
        h("span", null, "Asset"),
        h("span", null, "Service"),
      ),
      (web || []).map((w) => {
        const url =
          w.url ||
          "http" +
            (w.port === 443 || w.port === 8443 || w.port === 9443 ? "s" : "") +
            "://" +
            w.ip +
            (w.port === 80 || w.port === 443 ? "" : ":" + w.port);
        return h(
          "div",
          {
            key: "w" + w.port_id,
            className: "rt-row",
            style: {
              gridTemplateColumns: "1.6fr 1.2fr 130px 110px",
              cursor: "default",
            },
          },
          h(
            "a",
            {
              className: "rt-link rt-mono",
              href: url,
              target: "_blank",
              rel: "noreferrer",
              title: url,
            },
            url,
          ),
          h("span", { title: w.title || "" }, w.title || "—"),
          h("span", { className: "rt-mono" }, w.ip + " · " + w.segment_cidr),
          h(
            "span",
            { style: { fontSize: 11 } },
            [w.service, w.product, w.version].filter(Boolean).join(" "),
          ),
        );
      }),
      web === null
        ? h("div", { className: "rt-empty" }, "Loading...")
        : !web.length
          ? h(
              "div",
              { className: "rt-empty" },
              cidr
                ? "No web assets under this C segment"
                : "No web assets yet (URLs and titles are written after HTTP probing)",
            )
          : null,
    );

    let pane = listPane;
    if (view === "testing")
      pane = h(TestingTab, { engagement: eng, refreshKey: refreshKey });
    else if (view === "domain") pane = domainPane;
    else if (view === "web") pane = webPane;
    /* The discovery-time view brings its own scroll container, so it goes straight into rt-main's flex */
    else if (view === "timeline")
      pane = h(DiscoveryView, { engagement: eng, refreshKey: refreshKey });

    return h(
      "div",
      { className: "rt-split" },
      side,
      h(
        "div",
        { className: "rt-main" },
        view === "testing" ? null : toolbar,
        conclusion,
        state.error ? h("div", { className: "rt-err" }, state.error) : null,
        pane,
      ),
    );
  }

  /* ---------------------------------------------------------- Asset discovery timeline */
  /**
   * Asset discovery timeline: what was discovered when, and how much came in on which day.
   * ⚠️ This component was deleted along with the "remove graph view" change once -- the end marker of the deleted range was picked too wide
   *    (the graph canvas' closing lines sat right next to it), so the bundle self-check "client.js has the asset discovery-time view"
   *    turned red. When restoring it, the insertion point was pinned to "before the asset mapping comment block" so another deletion cannot sweep it away.
   */
  function DiscoveryView(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [day, setDay] = React.useState("");
    React.useEffect(() => {
      if (!eng) return;
      setData(null);
      api({ op: "discoveryTimeline", engagement: eng, limit: 200 }).then(
        (r) => {
          if (!r || r.ok === false) setErr((r && r.error) || "Load failed");
          else {
            setErr(null);
            setData(r);
          }
        },
        (e) => setErr(String((e && e.message) || e)),
      );
    }, [eng, refreshKey]);
    if (err)
      return h(
        "div",
        { className: "rt-pane" },
        h("div", { className: "rt-err" }, err),
      );
    if (!data) return h("div", { className: "rt-empty" }, "Loading...");
    const recent = (data.recent || []).filter(
      (a) => day === "" || String(a.discovered_at || "").slice(0, 10) === day,
    );
    return h(
      "div",
      { className: "rt-pane", style: { flex: 1, minHeight: 0 } },
      h(
        "div",
        { className: "rt-card" },
        h("h4", null, "Asset discovery timeline"),
        h(
          "div",
          {
            style: { fontSize: 12, color: "var(--dsw-alias-label-secondary)" },
          },
          "Total " +
            ((data.span && data.span.total) || 0) +
            " · earliest " +
            (data.span && data.span.first ? fmt(data.span.first) : "—") +
            " · latest " +
            (data.span && data.span.last ? fmt(data.span.last) : "—") +
            '(discovery time = the moment it first entered the asset library; repeat collection only refreshes "last collected")',
        ),
      ),
      (data.days || []).length === 0
        ? h("div", { className: "rt-empty" }, "No assets yet.")
        : null,
      h(
        "div",
        { className: "rt-card" },
        h(
          "h4",
          null,
          "Per-day stats",
          day
            ? h(
                "span",
                Object.assign(
                  {
                    className: "rt-tag",
                    style: { marginLeft: 6, cursor: "pointer" },
                  },
                  clickable(() => setDay(""), {
                    label: "Clear the per-day filter: " + day,
                  }),
                ),
                "Clear filter: " + day,
              )
            : null,
        ),
        h(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: 8 } },
          (data.days || []).map((d) =>
            h(
              "div",
              Object.assign(
                {
                  key: d.day,
                  className: "rt-seg" + (day === d.day ? " on" : ""),
                  style: { marginBottom: 0, cursor: "pointer" },
                  title:
                    d.day +
                    " - added " +
                    d.assets +
                    " hosts (internal " +
                    d.internal +
                    " / external " +
                    d.external +
                    ")",
                },
                clickable(() => setDay(day === d.day ? "" : d.day), {
                  label: "Filter assets discovered on " + d.day,
                  expanded: day === d.day,
                }),
              ),
              h("div", { className: "rt-seg-cidr" }, d.day),
              h(
                "div",
                { className: "rt-seg-meta" },
                d.assets +
                  " hosts · int " +
                  d.internal +
                  " / ext " +
                  d.external,
              ),
            ),
          ),
        ),
      ),
      h(
        "div",
        { className: "rt-card" },
        h(
          "h4",
          null,
          day
            ? day + " discovered assets (" + recent.length + ")"
            : "Recently discovered assets (" + recent.length + ")",
        ),
        recent.length === 0
          ? h(
              "div",
              { className: "rt-empty" },
              "No assets were added on this day.",
            )
          : null,
        recent.map((a) =>
          h(
            "div",
            { key: a.id, className: "rt-kv" },
            h(
              "b",
              { className: "rt-mono", style: { minWidth: 110 } },
              h(
                "span",
                {
                  className:
                    "rt-scope rt-scope-" +
                    (a.scope === "internal" ? "internal" : "external"),
                  style: { marginRight: 4 },
                },
                a.scope === "internal" ? "I" : "E",
              ),
              a.ip,
            ),
            h(
              "span",
              {
                style: {
                  minWidth: 132,
                  fontSize: 11.5,
                  color: "var(--dsw-alias-label-secondary)",
                },
              },
              a.discovered_at ? fmt(a.discovered_at) : "time unknown",
            ),
            h(
              "span",
              { style: { flex: 1 } },
              (a.primary_name || "—") +
                (a.open_ports ? " · " + a.open_ports + " ports" : ""),
            ),
            h(PriTag, { p: a.priority }),
          ),
        ),
      ),
    );
  }

  /* ---------------------------------------------------------- Agent prompts */
  function PromptsTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [roles, setRoles] = React.useState([]);
    const [active, setActive] = React.useState(null);
    const [draft, setDraft] = React.useState("");
    const [msg, setMsg] = React.useState(null);
    const [busy, setBusy] = React.useState(false);

    React.useEffect(() => {
      /* Allowed without a target too: the server falls back to the built-in default instead of reporting engagement required */
      api(eng ? { op: "prompts", engagement: eng } : { op: "prompts" }).then(
        (r) => {
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Read failed" });
            return;
          }
          setRoles(r.roles || []);
          if (r.roles && r.roles.length)
            setActive((cur) => cur || r.roles[0].role);
          if (r.builtin)
            setMsg({
              ok: "Currently on the built-in default prompt (create a target to save changes per target)",
            });
        },
        (e) => setMsg({ err: String((e && e.message) || e) }),
      );
    }, [eng, refreshKey]);

    React.useEffect(() => {
      const r = roles.find((x) => x.role === active);
      if (r) setDraft(r.content || "");
    }, [active, roles]);

    const save = () => {
      if (!eng) {
        setMsg({ err: "Create a target first, then save the prompts" });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({
        op: "savePrompt",
        engagement: eng,
        role: active,
        content: draft,
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Save failed" });
            return;
          }
          setRoles((list) =>
            list.map((x) =>
              x.role === active
                ? Object.assign({}, x, {
                    content: draft,
                    updated_at: new Date().toISOString(),
                  })
                : x,
            ),
          );
          setMsg({ ok: "Saved" });
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    /* Prompts on older targets are the old template; here you can restore the current role (or all of them) to the latest built-in version */
    const reset = (all) => {
      if (!eng) {
        setMsg({
          err: "Create a target first, then restore the default prompts",
        });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({
        op: "resetPrompts",
        engagement: eng,
        role: all ? undefined : active,
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Restore failed" });
            return;
          }
          setMsg({
            ok: "Restored the built-in default: " + (r.reset || []).join(", "),
          });
          api({ op: "prompts", engagement: eng }).then(
            (rr) => {
              if (rr && rr.ok) {
                setRoles(rr.roles || []);
                const cur2 = (rr.roles || []).find((x) => x.role === active);
                if (cur2) setDraft(cur2.content || "");
              }
            },
            () => {},
          );
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    const cur = roles.find((x) => x.role === active);
    const items = roles.map((r) =>
      h(
        "div",
        Object.assign(
          {
            key: r.role,
            className: "rt-item" + (active === r.role ? " on" : ""),
          },
          clickable(
            () => {
              setActive(r.role);
              setMsg(null);
            },
            {
              label: 'View the "' + r.title + '" prompt',
              expanded: active === r.role,
            },
          ),
        ),
        h("div", { className: "rt-item-name" }, r.title),
        h(
          "div",
          { className: "rt-item-desc" },
          (r.content || "").replace(/[#*`]/g, "").slice(0, 60) || "(empty)",
        ),
      ),
    );

    return h(
      "div",
      { className: "rt-split" },
      h("div", { className: "rt-list" }, items),
      h(
        "div",
        { className: "rt-main" },
        h(
          "div",
          { className: "rt-toolbar" },
          h(
            "span",
            { style: { fontWeight: 600 } },
            cur ? cur.title : "Prompts",
          ),
          h(
            "span",
            { className: "rt-tag" },
            "Updated " + fmt(cur && cur.updated_at),
          ),
          h("div", { className: "rt-spacer" }),
          h(
            "button",
            {
              className: "rt-btn",
              disabled: busy || !active,
              title: "Restore the current role to the latest built-in prompt",
              onClick: () => reset(false),
            },
            "Restore default for this role",
          ),
          h(
            "button",
            {
              className: "rt-btn",
              disabled: busy,
              title: "Restore all four roles to the latest built-in prompt",
              onClick: () => reset(true),
            },
            "Restore all defaults",
          ),
          h(
            "button",
            {
              className: "rt-btn rt-btn-primary",
              disabled: busy || !active,
              onClick: save,
            },
            busy ? "Saving..." : "Save",
          ),
        ),
        msg
          ? h(
              "div",
              { className: msg.err ? "rt-err" : "rt-foot" },
              msg.err || msg.ok,
            )
          : null,
        h(
          "div",
          { className: "rt-pane" },
          h("textarea", {
            className: "rt-textarea",
            value: draft,
            spellCheck: false,
            onChange: (e) => setDraft(e.target.value),
            placeholder: "System prompt for this role (Markdown)",
          }),
          h(
            "div",
            {
              style: {
                fontSize: 11,
                color: "var(--dsw-alias-label-secondary)",
                marginTop: 6,
              },
            },
            "After saving it is written to agents/" +
              (active || "role") +
              ".md. When the first line of a subsession task reads redteamRole: recon, assess, vuln-scan, exploit or internal, the matching file becomes part of the system prompt.",
          ),
        ),
      ),
    );
  }

  /* ---------------------------------------------------------- Skill library (DSH native) */
  function SkillsTab(props) {
    const refreshKey = props.refreshKey || 0;
    const [items, setItems] = React.useState([]);
    const [meta, setMeta] = React.useState({});
    const [err, setErr] = React.useState(null);
    const [q, setQ] = React.useState("");
    const [srcOnly, setSrcOnly] = React.useState(false);
    const [active, setActive] = React.useState(null);
    const [detail, setDetail] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [brokenOnly, setBrokenOnly] = React.useState(false);

    /* refresh=true skips the backend's 30-second availability cache (a skill body or env var may have just changed) */
    const load = (force) => {
      setBusy(true);
      api({ op: "skillCatalog", refresh: force === true }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          setMeta(r || {});
          setItems(r.items || []);
        },
        (e) => {
          setBusy(false);
          setErr(String((e && e.message) || e));
        },
      );
    };
    React.useEffect(load, [refreshKey]);

    const open = (skill) => {
      const name = skill && skill.name;
      const key =
        (skill && skill.library ? skill.library : "redteam") + ":" + name;
      if (active === key) {
        setActive(null);
        setDetail(null);
        return;
      }
      setActive(key);
      setDetail(null);
      api({
        op: "skillRead",
        name: name,
        library: skill.library || "redteam",
      }).then(
        (r) => {
          if (r && r.ok) setDetail(r);
          else setErr((r && r.error) || "Read failed");
        },
        (e) => setErr(String((e && e.message) || e)),
      );
    };

    const needle = q.trim().toLowerCase();
    let filtered = needle
      ? items.filter(
          (s) =>
            (s.name + " " + s.description + " " + s.whenToUse)
              .toLowerCase()
              .indexOf(needle) >= 0,
        )
      : items;
    if (srcOnly)
      filtered = filtered.filter(
        (s) => s.library !== "official" && s.fromPlugin === true,
      );
    if (brokenOnly)
      filtered = filtered.filter(
        (s) =>
          s.library !== "official" &&
          (s.availability === "broken" || s.availability === "unknown"),
      );
    /* Directory aggregation: see at a glance "where all these skills come from" (this project / another plugin / bundled root...) */
    const dirs = (meta.byDir || []).filter((d) => d.n > 0).slice(0, 6);
    const availSummary = meta.availability ? meta.availability.summary : null;
    const needRestart = err !== null && String(err).indexOf("unknown op") >= 0;

    const renderSkill = (s) =>
      h(
        "div",
        Object.assign(
          {
            key: (s.library || "redteam") + ":" + s.name,
            className:
              "rt-item" +
              (active === (s.library || "redteam") + ":" + s.name ? " on" : ""),
          },
          clickable(() => open(s), {
            label: "View skill " + s.name,
            expanded: active === (s.library || "redteam") + ":" + s.name,
          }),
        ),
        h(
          "div",
          { className: "rt-item-name" },
          s.name,
          s.modelInvocable === false
            ? h(
                "span",
                { className: "rt-tag", style: { marginLeft: 6 } },
                "Manual only",
              )
            : null,
          s.library === "official"
            ? h(
                "span",
                {
                  className: "rt-tag",
                  style: { marginLeft: 6 },
                  title:
                    "Official skill directory; not checked against the red team tool paths",
                },
                "Official",
              )
            : h(
                "span",
                {
                  className:
                    "rt-avail rt-avail-" + (s.availability || "unknown"),
                  style: { marginLeft: 6 },
                  title:
                    s.availability === "available"
                      ? "Available: the skill body loads. Missing external tools or keys are listed in the detail and do not block the call."
                      : (s.problems || []).join("\n") || "unknown",
                },
                s.availability === "available"
                  ? "Available"
                  : s.availability === "broken"
                    ? "Unavailable"
                    : "Unknown",
              ),
          h(
            "div",
            { className: "rt-item-desc" },
            s.description || "(no description)",
          ),
          h(
            "div",
            { className: "rt-kb-sub" },
            [
              s.source ? "source " + s.source : null,
              s.fromPlugin ? "bundled with this plugin" : null,
              s.provider ? s.provider : null,
              s.dir ? s.dir : null,
            ]
              .filter(Boolean)
              .join(" · "),
          ),
          (s.problems || []).length > 0 &&
            s.availability !== "available" &&
            s.library !== "official"
            ? h(
                "div",
                {
                  className: "rt-kb-sub",
                  style: {
                    color: "var(--dsw-alias-state-warn-primary, #f59e0b)",
                  },
                },
                "⚠ " + String(s.problems[0]).slice(0, 60),
              )
            : null,
        ),
      );
    const redteamRows = filtered
      .filter((s) => s.library !== "official")
      .map(renderSkill);
    const officialRows = filtered
      .filter((s) => s.library === "official")
      .map(renderSkill);
    const listItems = [];
    if (redteamRows.length > 0) {
      listItems.push(
        h(
          "div",
          {
            key: "head-redteam",
            className: "rt-kb-sub",
            style: { margin: "8px 0 4px", fontWeight: 600 },
          },
          "Red team skills",
        ),
      );
      listItems.push.apply(listItems, redteamRows);
    }
    if (officialRows.length > 0) {
      listItems.push(
        h(
          "div",
          {
            key: "head-official",
            className: "rt-kb-sub",
            style: { margin: "8px 0 4px", fontWeight: 600 },
          },
          "Official skills",
        ),
      );
      listItems.push.apply(listItems, officialRows);
    }

    return h(
      "div",
      { className: "rt-split" },
      h(
        "div",
        { className: "rt-list" },
        h("input", {
          className: "rt-input",
          style: { width: "100%", marginBottom: 8, boxSizing: "border-box" },
          placeholder: "Filter skills",
          value: q,
          onChange: (e) => setQ(e.target.value),
        }),
        h(
          "label",
          {
            className: "rt-kb-check",
            style: { display: "flex", margin: "0 0 6px" },
          },
          h("input", {
            type: "checkbox",
            checked: srcOnly,
            onChange: (e) => setSrcOnly(e.target.checked),
          }),
          "Only the ones bundled here (" + (meta.fromPlugin || 0) + ")",
        ),
        availSummary && (availSummary.broken > 0 || availSummary.unknown > 0)
          ? h(
              "label",
              {
                className: "rt-kb-check",
                style: { display: "flex", margin: "0 0 8px" },
                title:
                  "Only skills with a concrete gap (missing key / missing local path / infrastructure still a placeholder) or whose availability cannot be judged",
              },
              h("input", {
                type: "checkbox",
                checked: brokenOnly,
                onChange: (e) => setBrokenOnly(e.target.checked),
              }),
              "Only unavailable/unknown (" +
                ((availSummary.broken || 0) + (availSummary.unknown || 0)) +
                ")",
            )
          : null,
        availSummary
          ? h(
              "div",
              {
                style: {
                  display: "flex",
                  gap: 4,
                  flexWrap: "wrap",
                  marginBottom: 6,
                },
              },
              h(
                "span",
                { className: "rt-avail rt-avail-available" },
                "Available " + (availSummary.available || 0),
              ),
              availSummary.broken > 0
                ? h(
                    "span",
                    { className: "rt-avail rt-avail-broken" },
                    "Unavailable " + availSummary.broken,
                  )
                : null,
              availSummary.unknown > 0
                ? h(
                    "span",
                    { className: "rt-avail rt-avail-unknown" },
                    "Unknown " + availSummary.unknown,
                  )
                : null,
              h(
                "span",
                Object.assign(
                  {
                    className: "rt-tag",
                    style: { cursor: "pointer" },
                    title:
                      "Just changed a skill body or env var? Click here to skip the 30-second cache and look again",
                  },
                  clickable(() => load(true), {
                    label: "Re-check skill availability",
                  }),
                ),
                "Re-check availability",
              ),
            )
          : null,
        h(
          "div",
          {
            style: {
              fontSize: 11,
              color: "var(--dsw-alias-label-secondary)",
              marginBottom: 6,
            },
          },
          "Red team " +
            ((meta.libraries && meta.libraries.redteam) || 0) +
            " · official " +
            ((meta.libraries && meta.libraries.official) || 0),
          items.length > 100
            ? h(
                "div",
                { style: { marginTop: 3 } },
                "(most skills come from roots registered by other plugins or from your own skill directories; this plugin only bundles " +
                  (meta.fromPlugin || 0) +
                  ")",
              )
            : null,
        ),
        listItems,
      ),
      h(
        "div",
        { className: "rt-main" },
        h(
          "div",
          { className: "rt-toolbar" },
          h(
            "span",
            { style: { fontWeight: 600 } },
            detail ? detail.name : "Skill directory (DSH native)",
          ),
          h("div", { className: "rt-spacer" }),
          h(
            "button",
            { className: "rt-btn", disabled: busy, onClick: () => load(true) },
            busy ? "Refreshing..." : "Refresh",
          ),
        ),
        err
          ? needRestart
            ? h(
                "div",
                { className: "rt-empty" },
                "The host code for this module has been updated; restart the current host (official exe / community build / dsh web) once for the change to take effect",
              )
            : h("div", { className: "rt-err" }, err)
          : null,
        detail
          ? h(
              "div",
              { className: "rt-pane" },
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Description"),
                h("span", null, detail.description || "—"),
              ),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "When to use"),
                h("span", null, detail.whenToUse || "—"),
              ),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Source"),
                h(
                  "span",
                  null,
                  (detail.provider || "—") + " / " + (detail.source || "—"),
                ),
              ),
              (() => {
                const s2 = items.find(
                  (x) => (x.library || "redteam") + ":" + x.name === active,
                );
                if (!s2) return null;
                if (s2.library === "official") {
                  return h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Kind"),
                    h(
                      "span",
                      null,
                      "Official skill. Invoked by the host per task; not checked against red team tool paths.",
                    ),
                  );
                }
                const avail = s2.availability || "unknown";
                return h(
                  "div",
                  null,
                  h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Availability"),
                    h(
                      "span",
                      { className: "rt-avail rt-avail-" + avail },
                      avail === "available"
                        ? "Available"
                        : avail === "broken"
                          ? "Unavailable (concrete gaps)"
                          : "Unknown (the body cannot be read)",
                    ),
                  ),
                  (s2.problems || []).length > 0
                    ? h(
                        "div",
                        { className: "rt-kv" },
                        h(
                          "b",
                          null,
                          avail === "available"
                            ? "External tools not installed"
                            : "Gaps",
                        ),
                        h(
                          "span",
                          null,
                          s2.problems.map((x, i) =>
                            h("div", { key: "p" + i }, "· " + x),
                          ),
                        ),
                      )
                    : null,
                  (s2.needs_user || []).length > 0
                    ? h(
                        "div",
                        { className: "rt-kv" },
                        h("b", null, "Needs from you"),
                        h(
                          "span",
                          {
                            style: {
                              color:
                                "var(--dsw-alias-state-warn-primary, #f59e0b)",
                            },
                          },
                          s2.needs_user.map((x, i) =>
                            h("div", { key: "n" + i }, "· " + x),
                          ),
                        ),
                      )
                    : null,
                );
              })(),
              detail.path
                ? h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "File"),
                    h(
                      "span",
                      {
                        className: "rt-mono",
                        style: { wordBreak: "break-all" },
                      },
                      detail.path,
                    ),
                  )
                : null,
              h(
                "pre",
                {
                  className: "rt-md",
                  style: {
                    border: "1px solid var(--dsw-alias-border-l1)",
                    borderRadius: 6,
                    maxHeight: "52vh",
                  },
                },
                detail.content || "(empty)",
              ),
            )
          : h(
              "div",
              { className: "rt-pane" },
              h(
                "div",
                {
                  style: {
                    fontSize: 12,
                    color: "var(--dsw-alias-label-secondary)",
                    marginBottom: 8,
                  },
                },
                meta.note ||
                  "Skills are managed by the native DSH skill system; the red team agent calls them through the skill tool.",
              ),
              availSummary
                ? h(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        marginBottom: 8,
                        display: "flex",
                        gap: 6,
                        flexWrap: "wrap",
                        alignItems: "center",
                      },
                    },
                    h(
                      "span",
                      { className: "rt-avail rt-avail-available" },
                      "Available " + (availSummary.available || 0),
                    ),
                    availSummary.broken > 0
                      ? h(
                          "span",
                          { className: "rt-avail rt-avail-broken" },
                          "Unavailable " + availSummary.broken,
                        )
                      : null,
                    availSummary.unknown > 0
                      ? h(
                          "span",
                          { className: "rt-avail rt-avail-unknown" },
                          "Unknown " + availSummary.unknown,
                        )
                      : null,
                    h(
                      "span",
                      { style: { color: "var(--dsw-alias-label-secondary)" } },
                      "(" +
                        (meta.availability && meta.availability.cached
                          ? "cached at "
                          : "checked at ") +
                        (meta.availability && meta.availability.checked_at
                          ? fmt(meta.availability.checked_at)
                          : "—") +
                        ")",
                    ),
                  )
                : null,
              meta.availability && (meta.availability.broken || []).length > 0
                ? h(
                    "div",
                    { className: "rt-hint" },
                    h(
                      "div",
                      { style: { fontWeight: 600, marginBottom: 4 } },
                      "Skills that cannot run right now:",
                    ),
                    meta.availability.broken
                      .slice(0, 12)
                      .map((b) =>
                        h(
                          "div",
                          { key: b.name },
                          "· " +
                            b.name +
                            (b.problems && b.problems.length
                              ? " — " + b.problems[0]
                              : ""),
                        ),
                      ),
                  )
                : null,
              (meta.byDir || []).slice(0, 6).map((d) =>
                h(
                  "div",
                  {
                    key: d.key,
                    className: "rt-mono",
                    style: {
                      fontSize: 11,
                      marginBottom: 2,
                      overflowWrap: "anywhere",
                    },
                  },
                  d.n + " · " + d.key,
                ),
              ),
              (meta.byDir || []).length > 6
                ? h(
                    "div",
                    {
                      style: {
                        fontSize: 11,
                        color: "var(--dsw-alias-label-secondary)",
                      },
                    },
                    "…plus " +
                      ((meta.byDir || []).length - 6) +
                      " more directories (" +
                      items.length +
                      " skills in total)",
                  )
                : null,
              h(
                "div",
                { className: "rt-empty" },
                "Pick a skill on the left to see its content",
              ),
            ),
      ),
    );
  }

  /* ---------------------------------------------------------- Vulnerability results */
  const SEV_LABEL = {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
    info: "Info",
  };
  const STATUS_LABEL = {
    candidate: "To verify",
    confirmed: "Confirmed",
    "false-positive": "False positive",
    exploited: "Exploited",
    fixed: "Fixed",
  };
  const sevClass = (s) => "rt-sev rt-sev-" + (SEV_LABEL[s] ? s : "info");

  /** Target merging: aggregate by "scheme://host:port" so a URL with a path does not split the group. */
  function targetKeyOf(v) {
    const t = String(v.target || "").trim();
    if (t !== "") {
      const url = /^([a-z][a-z0-9+.-]*:\/\/[^/?#\s]+)/i.exec(t);
      if (url) return url[1];
      const head = /^([^\s/?#]+)/.exec(t);
      if (head) return head[1];
      return t;
    }
    return v.asset_ip || "(no target specified)";
  }

  /* ---------------------------------------------------------- Evidence rendering */
  /** Colors a raw HTTP message by "request line/status line + headers + body" so the eye can scan it. */
  function HttpBlock(props) {
    const text = String(props.text || "");
    if (!text) return null;
    const lines = text.split(/\r?\n/);
    const nodes = lines.map((ln, i) => {
      let cls = null;
      if (
        i === 0 &&
        /^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH|TRACE)\s/.test(ln)
      )
        cls = "rt-hl-req";
      else if (i === 0 && /^HTTP\//.test(ln)) cls = "rt-hl-res";
      else if (/^[A-Za-z0-9-]+:/.test(ln)) {
        const name = ln.split(":")[0].toLowerCase();
        if (
          name === "host" ||
          name === "cookie" ||
          name === "authorization" ||
          name === "content-type"
        )
          cls = "rt-hl-req";
      }
      return h(
        "div",
        { key: "l" + i, className: cls || undefined },
        ln === "" ? "\u00a0" : ln,
      );
    });
    return h(
      "pre",
      { className: "rt-evi-body" + (props.compact ? " req" : "") },
      nodes,
    );
  }

  /** Evidence block in the vulnerability detail: structured evidence text plus the raw HTTP request/response records for this vulnerability. */
  function detailEvidence(v) {
    const evi = String(v.evidence || "").trim();
    const looksHttp =
      /^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH|HTTP\/)/m.test(evi) ||
      /\n[A-Za-z-]+: /.test(evi);
    const blocks = [];
    if (evi) {
      blocks.push(
        h(
          "div",
          { key: "ev", className: "rt-evi" },
          h(
            "div",
            { className: "rt-evi-head" },
            "Evidence summary",
            h(
              "span",
              { className: "rt-tag" },
              looksHttp ? "raw message" : "text",
            ),
            h("div", { className: "rt-spacer" }),
            h(
              "button",
              {
                className: "rt-btn",
                style: { padding: "0 6px", fontSize: 11 },
                onClick: (e) => {
                  e.stopPropagation();
                  copyText(evi);
                },
              },
              "Copy",
            ),
          ),
          looksHttp
            ? h(HttpBlock, { text: evi })
            : h("pre", { className: "rt-evi-body" }, evi),
        ),
      );
    }
    const http = v.http_evidence || [];
    for (const e of http) {
      blocks.push(
        h(
          "div",
          { key: "h" + e.id, className: "rt-evi" },
          h(
            "div",
            { className: "rt-evi-head" },
            e.label || "HTTP evidence",
            h(
              "span",
              { className: "rt-tag" },
              (e.method || "") +
                " " +
                (e.status === null || e.status === undefined ? "" : e.status),
            ),
            h("div", { className: "rt-spacer" }),
            h(
              "span",
              {
                style: {
                  fontWeight: 400,
                  color: "var(--dsw-alias-label-secondary)",
                },
              },
              fmt(e.captured_at || e.created_at),
            ),
          ),
          e.request
            ? h(
                "div",
                null,
                h(
                  "div",
                  { className: "rt-evi-head", style: { borderTop: "none" } },
                  "▸ Request (paste straight into Burp Repeater)",
                ),
                h(HttpBlock, { text: e.request, compact: true }),
              )
            : null,
          e.response
            ? h(
                "div",
                null,
                h("div", { className: "rt-evi-head" }, "▸ Response"),
                h(HttpBlock, { text: e.response }),
              )
            : null,
          e.note
            ? h(
                "pre",
                { className: "rt-evi-body", style: { maxHeight: 80 } },
                e.note,
              )
            : null,
        ),
      );
    }
    if (blocks.length === 0) {
      blocks.push(
        h(
          "div",
          { key: "none", className: "rt-kv" },
          h("b", null, "Evidence"),
          h(
            "span",
            { style: { color: "var(--dsw-alias-state-error-primary)" } },
            "Missing -- a finding without verification or evidence is not counted in the report; add it with redteam_http_evidence_add",
          ),
        ),
      );
    }
    return h("div", { key: "eviwrap" }, blocks);
  }

  function FindingsTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [sev, setSev] = React.useState("");
    const [status, setStatus] = React.useState("");
    const [q, setQ] = React.useState("");
    const [qApplied, setQApplied] = React.useState("");
    const [state, setState] = React.useState({
      loading: false,
      error: null,
      total: 0,
      items: [],
      stats: null,
    });
    const [creds, setCreds] = React.useState([]);
    const [accesses, setAccesses] = React.useState([]);
    const [files, setFiles] = React.useState([]);
    const [openId, setOpenId] = React.useState(null);
    const [msg, setMsg] = React.useState(null);
    /* Sub-tabs: vulnerabilities / credentials / access sessions (credentials no longer spill out at the bottom of the vulnerability page) */
    const [subTab, setSubTab] = React.useState("vulns");
    /* Group by target by default: 322 flat rows are unreadable, so start with "which host gave us what" */
    const [grouped, setGrouped] = React.useState(true);
    const collapse = useCollapse("findings:" + eng);

    const load = () => {
      if (!eng) return;
      api({
        op: "vulns",
        engagement: eng,
        severity: sev || undefined,
        status: status || undefined,
        q: qApplied || undefined,
        limit: 200,
      }).then(
        (r) => {
          if (!r || r.ok === false) {
            setState({
              loading: false,
              error: (r && r.error) || "Query failed",
              total: 0,
              items: [],
              stats: null,
            });
            return;
          }
          setState({
            loading: false,
            error: null,
            total: r.total,
            items: r.items || [],
            stats: r.stats || null,
          });
        },
        (e) =>
          setState({
            loading: false,
            error: String((e && e.message) || e),
            total: 0,
            items: [],
            stats: null,
          }),
      );
      api({ op: "credentials", engagement: eng }).then(
        (r) => setCreds((r && r.items) || []),
        () => {},
      );
      api({ op: "access", engagement: eng }).then(
        (r) => setAccesses((r && r.items) || []),
        () => {},
      );
      api({ op: "attackFiles", engagement: eng }).then(
        (r) => setFiles((r && r.items) || []),
        () => {},
      );
    };
    React.useEffect(load, [eng, sev, status, qApplied, refreshKey]);

    const setVulnStatus = (id, next) => {
      setMsg(null);
      api({
        op: "updateVuln",
        engagement: eng,
        id: id,
        patch: { status: next },
      }).then(
        (r) => {
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Update failed" });
            return;
          }
          setMsg({ ok: 'Updated to "' + (STATUS_LABEL[next] || next) + '"' });
          load();
        },
        (e) => setMsg({ err: String((e && e.message) || e) }),
      );
    };

    const stats =
      state.stats && state.stats.bySeverity
        ? state.stats
        : { bySeverity: {}, byStatus: {} };
    const needRestart =
      state.error !== null && String(state.error).indexOf("unknown op") >= 0;

    const allFiles = (files || []).flatMap((g) =>
      (g.files || []).map((f) => Object.assign({ target: g.target }, f)),
    );
    const filesByVuln = new Map();
    const orphanFiles = [];
    for (const f of allFiles) {
      const vid =
        f.vuln_id === null || f.vuln_id === undefined
          ? null
          : Number(f.vuln_id);
      if (vid === null) {
        orphanFiles.push(f);
        continue;
      }
      if (!filesByVuln.has(vid)) filesByVuln.set(vid, []);
      filesByVuln.get(vid).push(f);
    }

    /* ── Conclusion row: conclusions only, and every number is a filter ─────────────────────── */
    const concl = (key, label, value, active, onClick) =>
      h(
        "span",
        Object.assign(
          {
            key: key,
            className: "rt-concl-i" + (active ? " on" : ""),
            title: "Click to filter / click again to clear",
          },
          clickable(onClick, {
            label: 'Filter by "' + label + '" (' + (value || 0) + ")",
            expanded: active,
          }),
        ),
        h("b", null, String(value || 0)),
        h("span", null, label),
      );
    const conclusion = h(
      "div",
      { className: "rt-concl" },
      concl(
        "conf",
        "Confirmed",
        stats.byStatus.confirmed || 0,
        status === "confirmed",
        () => setStatus((v) => (v === "confirmed" ? "" : "confirmed")),
      ),
      concl(
        "exp",
        "Exploited",
        stats.byStatus.exploited || 0,
        status === "exploited",
        () => setStatus((v) => (v === "exploited" ? "" : "exploited")),
      ),
      concl(
        "crit",
        "Critical",
        stats.bySeverity.critical || 0,
        sev === "critical",
        () => setSev((v) => (v === "critical" ? "" : "critical")),
      ),
      concl("high", "High", stats.bySeverity.high || 0, sev === "high", () =>
        setSev((v) => (v === "high" ? "" : "high")),
      ),
      concl(
        "med",
        "Medium",
        stats.bySeverity.medium || 0,
        sev === "medium",
        () => setSev((v) => (v === "medium" ? "" : "medium")),
      ),
      concl("gain", "Gained access", stats.withGained || 0, false, () => {}),
      h("div", { className: "rt-spacer" }),
      h(
        "span",
        { style: { fontSize: 11, color: "var(--dsw-alias-label-secondary)" } },
        "Grouped by target by default · " +
          (stats.targetGroups || 0) +
          " targets",
      ),
    );

    const head = h(
      "div",
      { className: "rt-vrow head" },
      h("span", null, "Severity"),
      h("span", null, "Vulnerability / ID"),
      h("span", null, "Target"),
      h("span", null, "What we got"),
      h("span", null, "Status"),
      h("span", null, "Confidence"),
    );

    /* A single vulnerability (row + expandable detail), shared by the grouped and the flat view */
    const vulnRows = (v, compact) => {
      const out = [];
      const gainedList = String(v.gained || "")
        .split(/[\u3001,;\uff0c\uff1b]/) // i18n: escaped host-language matcher (behavior unchanged)
        .map((x) => x.trim())
        .filter(Boolean);
      const open = openId === v.id;
      out.push(
        h(
          "div",
          {
            key: "v" + v.id,
            className: "rt-vrow",
            role: "button",
            tabIndex: 0,
            style: compact
              ? {
                  cursor: "pointer",
                  gridTemplateColumns: "58px minmax(0,1fr) 104px 68px",
                }
              : { cursor: "pointer" },
            onClick: () => setOpenId(open ? null : v.id),
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpenId(open ? null : v.id);
              }
            },
          },
          h(
            "span",
            null,
            h(
              "span",
              { className: sevClass(v.severity) },
              SEV_LABEL[v.severity] || v.severity,
            ),
          ),
          h(
            "span",
            { title: v.title || "" },
            h("span", { className: "rt-sec-caret" }, open ? "▾" : "▸"),
            (v.cve ? v.cve + " " : "") + (v.title || ""),
          ),
          compact
            ? null
            : h(
                "span",
                { className: "rt-mono", title: v.target || "" },
                v.target || v.asset_ip || "—",
              ),
          h(
            "span",
            { title: v.gained || "" },
            gainedList.length
              ? h(
                  "span",
                  {
                    className: "rt-gain",
                    style: {
                      maxWidth: "100%",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      display: "inline-block",
                    },
                  },
                  gainedList[0] +
                    (gainedList.length > 1
                      ? " +" + (gainedList.length - 1)
                      : ""),
                )
              : h(
                  "span",
                  { style: { color: "var(--dsw-alias-label-secondary)" } },
                  "—",
                ),
          ),
          h(
            "span",
            null,
            h(
              "span",
              { className: "rt-tag" },
              STATUS_LABEL[v.status] || v.status,
            ),
          ),
          compact
            ? null
            : h(
                "span",
                null,
                v.confidence === null || v.confidence === undefined
                  ? "—"
                  : Math.round(v.confidence * 100) + "%",
              ),
        ),
      );
      if (openId !== v.id) return out;
      out.push(
        h(
          "div",
          {
            key: "vd" + v.id,
            className: "rt-vrow",
            style: { cursor: "default", gridTemplateColumns: "1fr" },
          },
          h(
            "div",
            { className: "rt-vdetail" },
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "What we got"),
              gainedList.length
                ? h(
                    "span",
                    null,
                    gainedList.map((g, gi) =>
                      h(
                        "span",
                        {
                          key: "g" + gi,
                          className: "rt-gain",
                          style: { marginRight: 6 },
                        },
                        g,
                      ),
                    ),
                  )
                : h(
                    "span",
                    { style: { color: "var(--dsw-alias-label-secondary)" } },
                    "Not recorded -- after you gain privileges or results, use redteam_vuln_update to fill in gained (e.g. server access, internal tunnel, admin account on the console)",
                  ),
            ),
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Target"),
              h(
                "span",
                { className: "rt-mono", style: { wordBreak: "break-all" } },
                v.target || "—",
              ),
            ),
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Asset"),
              h(
                "span",
                null,
                (v.asset_ip || "—") + " · " + (v.segment_cidr || ""),
              ),
            ),
            h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Source"),
              h(
                "span",
                null,
                (v.source || "—") +
                  " · " +
                  (v.found_by_agent || "—") +
                  " · " +
                  fmt(v.found_at),
              ),
            ),
            detailEvidence(v),
            (() => {
              const mine = filesByVuln.get(Number(v.id)) || [];
              return h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Attack files"),
                mine.length
                  ? h(
                      "span",
                      null,
                      mine.map((f, fi) =>
                        h(
                          "div",
                          { key: "af" + fi, style: { marginBottom: 3 } },
                          "· " +
                            (f.kind ? "[" + f.kind + "] " : "") +
                            (f.name || "(unnamed)") +
                            (f.description ? " — " + f.description : ""),
                          h(
                            "div",
                            {
                              className: "rt-mono",
                              style: {
                                fontSize: 11,
                                marginLeft: 12,
                                color: "var(--dsw-alias-label-secondary)",
                                overflowWrap: "anywhere",
                              },
                            },
                            f.path || "",
                          ),
                        ),
                      ),
                    )
                  : h(
                      "span",
                      { style: { color: "var(--dsw-alias-label-secondary)" } },
                      "(none) use redteam_attack_file_add to archive the script / shell / EXP that exploited this vulnerability, and pass vuln_id",
                    ),
              );
            })(),
            h(
              "div",
              { className: "rt-actions" },
              h(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "confirmed");
                  },
                },
                "Confirm",
              ),
              h(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "exploited");
                  },
                },
                "Exploited",
              ),
              h(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "false-positive");
                  },
                },
                "False positive",
              ),
              h(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "fixed");
                  },
                },
                "Fixed",
              ),
            ),
          ),
        ),
      );
      return out;
    };

    const rows = [];
    if (grouped) {
      /* Group by target: first see "which host gave us what", then open a group for the individual vulnerabilities */
      const groups = new Map();
      for (const v of state.items) {
        const key = targetKeyOf(v);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(v);
      }
      const SEV_RANK = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
      const list = Array.from(groups.entries())
        .map(([key, vs]) => ({
          key,
          vulns: vs,
          top: vs
            .slice()
            .sort(
              (a, b) =>
                (SEV_RANK[a.severity] ?? 9) - (SEV_RANK[b.severity] ?? 9),
            )[0],
          gained: Array.from(
            new Set(
              vs.flatMap((v) =>
                String(v.gained || "")
                  .split(/[\u3001,;\uff0c\uff1b]/) // i18n: escaped host-language matcher (behavior unchanged)
                  .map((x) => x.trim())
                  .filter(Boolean),
              ),
            ),
          ),
          exploited: vs.filter((v) => v.status === "exploited").length,
        }))
        .sort(
          (a, b) =>
            (SEV_RANK[a.top.severity] ?? 9) - (SEV_RANK[b.top.severity] ?? 9) ||
            b.vulns.length - a.vulns.length,
        );
      for (const g of list) {
        const key = "target:" + g.key;
        const defOpen = false;
        rows.push(
          h(
            Section,
            {
              key: "sec:" + g.key,
              tone: "target",
              title: g.key,
              count: g.vulns.length + " vulnerabilities",
              sub: [
                SEV_LABEL[g.top.severity] || g.top.severity,
                g.exploited ? "exploited " + g.exploited : null,
                g.top.asset_ip && g.top.asset_ip !== g.key
                  ? "asset " + g.top.asset_ip
                  : null,
              ]
                .filter(Boolean)
                .join(" · "),
              right: g.gained.length
                ? g.gained.slice(0, 2).join(" / ") +
                  (g.gained.length > 2 ? " +" + (g.gained.length - 2) : "")
                : "no privileges recorded",
              open: collapse.isOpen(key, defOpen),
              onToggle: collapse.toggle(key, defOpen),
            },
            g.vulns.map((v) => vulnRows(v, true)),
          ),
        );
      }
      if (!list.length && !state.loading && !state.error) {
        rows.push(
          h(
            "div",
            { key: "none", className: "rt-empty" },
            "No vulnerabilities recorded",
          ),
        );
      }
    } else {
      for (const v of state.items) rows.push(...vulnRows(v));
    }

    const toolbar = h(
      "div",
      { className: "rt-toolbar" },
      h("input", {
        className: "rt-input",
        style: { flex: "1 1 140px" },
        placeholder: "Search title / CVE / target (Enter)",
        value: q,
        onChange: (e) => setQ(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter") setQApplied(q);
        },
      }),
      h(
        "button",
        { className: "rt-btn", onClick: () => setQApplied(q) },
        "Search",
      ),
      h(
        "select",
        {
          className: "rt-input",
          value: sev,
          onChange: (e) => setSev(e.target.value),
        },
        h("option", { value: "" }, "All severities"),
        h("option", { value: "critical" }, "Critical"),
        h("option", { value: "high" }, "High"),
        h("option", { value: "medium" }, "Medium"),
        h("option", { value: "low" }, "Low"),
        h("option", { value: "info" }, "Info"),
      ),
      h(
        "select",
        {
          className: "rt-input",
          value: status,
          onChange: (e) => setStatus(e.target.value),
        },
        h("option", { value: "" }, "All statuses"),
        h("option", { value: "candidate" }, "To verify"),
        h("option", { value: "confirmed" }, "Confirmed"),
        h("option", { value: "exploited" }, "Exploited"),
        h("option", { value: "false-positive" }, "False positive"),
        h("option", { value: "fixed" }, "Fixed"),
      ),
    );

    const credSection = h(
      "div",
      null,
      h(
        "div",
        { className: "rt-section" },
        "Credentials · " +
          creds.length +
          (creds.length
            ? " (plaintext shown inline, mind screen sharing / recording)"
            : ""),
      ),
      creds.length
        ? h(
            "div",
            { style: { padding: "4px 10px 0" } },
            creds.map((c) =>
              h(
                "div",
                { key: "c" + c.id, className: "rt-cred" },
                h(
                  "div",
                  { className: "rt-cred-head" },
                  h("span", { className: "rt-cred-host" }, c.host),
                  c.username
                    ? h("span", { className: "rt-tag" }, c.username)
                    : null,
                  h(
                    "span",
                    { className: "rt-tag rt-tag-passive" },
                    c.secret_type || "password",
                  ),
                  c.privilege
                    ? h(
                        "span",
                        { className: "rt-tag rt-tag-active" },
                        c.privilege,
                      )
                    : null,
                  h("div", { className: "rt-spacer" }),
                  h(
                    "button",
                    {
                      className: "rt-btn",
                      style: { padding: "0 6px", fontSize: 11 },
                      onClick: (e) => {
                        e.stopPropagation();
                        copyText(String(c.secret_value || ""));
                      },
                    },
                    "Copy",
                  ),
                ),
                c.secret_value
                  ? h(
                      "div",
                      { className: "rt-secret", title: "Click to select all" },
                      c.secret_value,
                    )
                  : h(
                      "div",
                      { className: "rt-secret-none" },
                      "No plaintext recorded -- fill in secret_value via redteam_credential_add so the panel can show it directly",
                    ),
                h(
                  "div",
                  { className: "rt-cred-meta" },
                  [
                    c.source ? "source " + c.source : null,
                    c.tool ? "tool " + c.tool : null,
                    c.secret_ref ? "evidence " + c.secret_ref : null,
                    c.found_by_agent ? "by " + c.found_by_agent : null,
                    c.found_at ? fmt(c.found_at) : null,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                ),
                c.note
                  ? h("div", { className: "rt-cred-meta" }, "Note: " + c.note)
                  : null,
              ),
            ),
          )
        : h(
            "div",
            { className: "rt-empty" },
            "No credentials yet (once you capture a password / key / hash, record it with redteam_credential_add and it is reusable in seconds)",
          ),
    );

    const accessSection = h(
      "div",
      null,
      h(
        "div",
        { className: "rt-section" },
        "Access sessions obtained · " + accesses.length,
      ),
      accesses.length
        ? accesses.map((a) =>
            h(
              "div",
              {
                key: "a" + a.id,
                className: "rt-vrow",
                style: {
                  cursor: "default",
                  gridTemplateColumns: "1fr 110px 80px 80px 1fr",
                },
              },
              h("span", { className: "rt-mono" }, a.host),
              h("span", null, a.username || "—"),
              h(
                "span",
                null,
                h(
                  "span",
                  { className: "rt-tag rt-tag-active" },
                  a.method || "—",
                ),
              ),
              h("span", null, a.privilege || "—"),
              h(
                "span",
                { className: "rt-mono", title: a.session_ref || "" },
                a.session_ref || "—",
              ),
            ),
          )
        : h("div", { className: "rt-empty" }, "None yet"),
    );

    const subTabBtn = (key, label, n) =>
      h(
        "span",
        Object.assign(
          {
            className: "rt-subtab" + (subTab === key ? " on" : ""),
          },
          clickable(() => setSubTab(key), {
            label: label + " (" + n + ")",
            expanded: subTab === key,
          }),
        ),
        label + " " + n,
      );

    return h(
      "div",
      { className: "rt-main" },
      toolbar,
      conclusion,
      h(
        "div",
        { className: "rt-subtabs" },
        subTabBtn("vulns", "Vulnerabilities", state.total || 0),
        subTabBtn("files", "Attack files", allFiles.length),
        subTabBtn("creds", "Credentials", creds.length),
        subTabBtn("access", "Access sessions", accesses.length),
        h("div", { className: "rt-spacer" }),
        grouped
          ? h(
              "button",
              {
                className: "rt-btn",
                title: "Expand all targets",
                onClick: () =>
                  collapse.setAll(
                    (state.items || []).map((v) => "target:" + targetKeyOf(v)),
                    true,
                  ),
              },
              "Expand all",
            )
          : null,
        grouped
          ? h(
              "button",
              {
                className: "rt-btn",
                title: "Collapse all targets",
                onClick: () =>
                  collapse.setAll(
                    (state.items || []).map((v) => "target:" + targetKeyOf(v)),
                    false,
                  ),
              },
              "Collapse all",
            )
          : null,
        h(
          "button",
          {
            className: "rt-btn" + (grouped ? " rt-btn-primary" : ""),
            title: grouped
              ? "Current: grouped by target (see which host gave us what first)"
              : "Current: one row per vulnerability",
            onClick: () => setGrouped((g) => !g),
          },
          grouped ? "Group by target" : "Flat list",
        ),
      ),
      msg
        ? h(
            "div",
            { className: msg.err ? "rt-err" : "rt-foot" },
            msg.err || msg.ok,
          )
        : null,
      needRestart
        ? h(
            "div",
            { className: "rt-empty" },
            "The host code for this module has been updated; restart the current host (official exe / community build / dsh web) once for the change to take effect",
          )
        : null,
      state.error && !needRestart
        ? h("div", { className: "rt-err" }, state.error)
        : null,
      subTab === "files"
        ? h(
            "div",
            { className: "rt-body", style: { overflow: "auto" } },
            h(
              "div",
              { className: "rt-hint", style: { marginBottom: 8 } },
              'Attack files are organized per target directory (the former "Attack files" tab); the files attached to each vulnerability are also visible right in its detail view.' +
                (orphanFiles.length
                  ? " Right now " +
                    orphanFiles.length +
                    " file(s) have no vuln_id attached; it is worth adding one so they line up with a vulnerability."
                  : ""),
            ),
            h(AttackFilesTab, { engagement: eng, refreshKey: refreshKey }),
          )
        : subTab === "creds"
          ? h(
              "div",
              { className: "rt-body", style: { overflow: "auto" } },
              credSection,
            )
          : subTab === "access"
            ? h(
                "div",
                { className: "rt-body", style: { overflow: "auto" } },
                accessSection,
              )
            : h(
                "div",
                { className: "rt-table" },
                grouped ? null : head,
                rows,
                !state.loading && !state.items.length && !state.error
                  ? h(
                      "div",
                      { className: "rt-empty" },
                      "No vulnerabilities recorded",
                    )
                  : null,
              ),
    );
  }

  /* ---------------------------------------------------------- Attack chain */
  const STAGE_LABEL = {
    recon: "Recon",
    vuln: "Vulnerability discovery",
    exploit: "Exploitation",
    access: "Access obtained",
    pivot: "Internal pivot",
    data: "Sensitive data",
    other: "Other",
  };

  /* ---------------------------------------------------------- Attack chain (five stages) */
  /**
   * Chains the stages by attack-surface position:
   * (1) recon -> (2) internet asset access -> (3) boundary breach -> (4) internal asset access -> (5) target access.
   * Each stage covers only two things: how many points this step took (and the running total), and which assets/tunnels are involved.
   * A = vertical chain (detailed); B = horizontal chain (the whole thing on one screen).
   */
  function ChainTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [loading, setLoading] = React.useState(false);
    const [view, setView] = React.useState("A");
    const [openId, setOpenId] = React.useState(null);

    const load = () => {
      if (!eng) return;
      setLoading(true);
      api({ op: "scoreChain", engagement: eng }).then(
        (r) => {
          setLoading(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
        },
        (e) => {
          setLoading(false);
          setErr(String((e && e.message) || e));
        },
      );
    };
    React.useEffect(load, [eng, refreshKey]);

    const stages = (data && data.stages) || [];
    const summary = (data && data.summary) || null;
    const toggle = (id) => setOpenId((cur) => (cur === id ? null : id));
    const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥"];

    /* Details of a single scoring hit */
    const hitDetail = (x) =>
      h(
        "div",
        { className: "rt-flow-detail" },
        h(
          "div",
          { className: "rt-kv" },
          h("b", null, "Target"),
          h(
            "span",
            { className: "rt-mono", style: { wordBreak: "break-all" } },
            x.target || "—",
          ),
        ),
        x.asset_ip
          ? h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Asset"),
              h("span", { className: "rt-mono" }, x.asset_ip),
            )
          : null,
        x.vuln_title
          ? h(
              "div",
              { className: "rt-kv" },
              h("b", null, "Exploited vulnerability"),
              h(
                "span",
                null,
                [x.vuln_cve, x.vuln_title].filter(Boolean).join(" "),
              ),
            )
          : null,
        h(
          "div",
          { className: "rt-kv" },
          h("b", null, "Count"),
          h(
            "span",
            null,
            "#" +
              x.nth_of_point +
              " of its kind · +" +
              (x.points || 0) +
              " pts",
          ),
        ),
        h(
          "div",
          { className: "rt-kv" },
          h("b", null, "Record"),
          h(
            "span",
            null,
            fmt(x.recorded_at) + (x.recorded_by ? " · " + x.recorded_by : ""),
          ),
        ),
        x.evidence
          ? h(Clip, { label: "Results and evidence", text: x.evidence })
          : null,
      );

    const hitRow = (x) =>
      h(
        "div",
        {
          key: "h" + x.id,
          className: "rt-ap-hit" + (openId === x.id ? " open" : ""),
          role: "button",
          tabIndex: 0,
          onClick: () => toggle(x.id),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggle(x.id);
            }
          },
        },
        h(
          "div",
          { className: "rt-ap-hit-head" },
          h(
            "span",
            {
              className: "rt-ap-pts" + (x.counted ? "" : " uncounted"),
              title: x.capped_reason || undefined,
            },
            "+" + (x.counted ? x.points || 0 : 0),
          ),
          h("span", { className: "rt-ap-hit-name" }, x.point_name),
          x.capped
            ? h(
                "span",
                {
                  className: "rt-tag rt-tag-warn",
                  title:
                    x.capped_reason ||
                    "only the highest-scoring hit per asset and port counts",
                },
                "Service maxed out · no score",
              )
            : null,
          x.nth_of_point > 1
            ? h("span", { className: "rt-ap-nth" }, "Hit #" + x.nth_of_point)
            : null,
          h(
            "span",
            { className: "rt-ap-hit-target" },
            x.target || x.asset_ip || "—",
          ),
        ),
        x.action
          ? h(
              "div",
              {
                className: "rt-ap-act" + (x.action_inferred ? " inferred" : ""),
              },
              "Action: " +
                (x.action.title || "(unnamed step)") +
                (x.action_inferred ? " (inferred)" : ""),
            )
          : null,
        openId === x.id ? hitDetail(x) : null,
      );

    /* Asset row (recon stage / assets involved in each stage) */
    const assetRow = (a) =>
      h(
        "div",
        { key: "a" + a.id, className: "rt-ap-asset" },
        h(
          "span",
          {
            className:
              "rt-scope rt-scope-" +
              (a.scope === "internal" ? "internal" : "external"),
          },
          a.scope === "internal" ? "I" : "E",
        ),
        h("span", { className: "rt-mono", style: { fontWeight: 600 } }, a.ip),
        a.segment_cidr
          ? h("span", { className: "rt-ap-nth" }, a.segment_cidr)
          : null,
        h("span", { className: "rt-ap-nth" }, "Ports " + (a.open_ports || 0)),
        a.vulns
          ? h("span", { className: "rt-ap-nth" }, "Vulns " + a.vulns)
          : null,
        a.priority
          ? h("span", { className: "rt-tag" }, "Ease " + a.priority)
          : null,
        h("div", { className: "rt-spacer" }),
        h("span", { className: "rt-ap-pts" }, "+" + (a.points || 0) + " pts"),
        h("span", { className: "rt-ap-nth" }, (a.hits || 0) + " hits"),
      );

    /* The attack chain only covers "how far we got and how many points we took": it does not show the tactics
         or the tool list -- those are execution details that would drown out the score and asset information. */

    /* ── A: vertical attack chain ─────────────────────────────────────────── */
    const stageA = (st, i) => {
      const isRecon = st.code === "recon";
      const body = [];
      if (isRecon) {
        body.push(
          h(
            "div",
            { key: "at", className: "rt-ap-sub" },
            "Assets that scored · " + st.assetCount,
          ),
        );
        body.push(
          h(
            "div",
            { key: "al", className: "rt-ap-assets" },
            st.assets.length
              ? st.assets.map(assetRow)
              : h(
                  "div",
                  { className: "rt-ap-none" },
                  "No assets have scored yet",
                ),
          ),
        );
      } else {
        body.push(
          h(
            "div",
            { key: "ht", className: "rt-ap-sub" },
            "Hit " +
              st.hits +
              " time(s)" +
              (st.points ? " · +" + st.points + " pts" : ""),
          ),
        );
        body.push(
          h(
            "div",
            { key: "hl", className: "rt-ap-hits" },
            st.items.length
              ? st.items.map(hitRow)
              : h(
                  "div",
                  { className: "rt-ap-none" },
                  "No score in this stage yet",
                ),
          ),
        );
        if (st.code === "boundary") {
          const selfOnly = (st.tunnels_self_only || []).length;
          body.push(
            h(
              "div",
              { key: "tt", className: "rt-ap-sub" },
              "Channels crossing the target boundary · " +
                st.tunnels.length +
                " total" +
                (selfOnly
                  ? " (" +
                    selfOnly +
                    " more only sit on our own VPS / self-hosted server, so they do not count as a breach)"
                  : ""),
            ),
          );
          if (selfOnly && st.tunnels.length === 0) {
            body.push(
              h(
                "div",
                { key: "tw", className: "rt-ap-none" },
                "⚠️ Every existing channel lives on our own server and never touches the target -- that is not a boundary breach. You need a target-side channel (reverse shell back to us / an frp client running on the target / suo5 through the target's WebShell).",
              ),
            );
          }
          body.push(
            h(
              "div",
              { key: "tl", className: "rt-ap-tunnels" },
              st.tunnels.length
                ? st.tunnels.map((t) =>
                    h(
                      "div",
                      { key: "t" + t.id, className: "rt-ap-tunnel" },
                      h(
                        "span",
                        { className: "rt-tag rt-tag-passive" },
                        t.kind || "tunnel",
                      ),
                      h(
                        "span",
                        { className: "rt-mono", style: { fontWeight: 600 } },
                        t.listen || "—",
                      ),
                      h(
                        "span",
                        {
                          className:
                            "rt-tag " +
                            (t.status === "active" ? "rt-tag-live" : ""),
                          style: t.status === "active" ? {} : { opacity: 0.7 },
                        },
                        t.status === "active" ? "Up" : t.status || "unknown",
                      ),
                      h(
                        "span",
                        {
                          className: "rt-ap-nth",
                          style: {
                            minWidth: 0,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          },
                        },
                        "Reachable " + (t.reach || "—"),
                      ),
                    ),
                  )
                : h(
                    "div",
                    { className: "rt-ap-none" },
                    "No tunnel established yet (once it is up, register it with redteam_tunnel_add)",
                  ),
            ),
          );
        }
        if (st.assets.length && st.code !== "boundary") {
          body.push(
            h(
              "div",
              { key: "at", className: "rt-ap-sub" },
              "Assets involved · " + st.assetCount,
            ),
          );
          body.push(
            h(
              "div",
              { key: "al", className: "rt-ap-assets" },
              st.assets.map(assetRow),
            ),
          );
        }
      }

      return h(
        "div",
        { key: "st" + st.code, className: "rt-ap-stage" },
        h(
          "div",
          { className: "rt-ap-head", style: { borderLeftColor: st.color } },
          h(
            "span",
            { className: "rt-ap-no", style: { background: st.color } },
            CIRCLED[i] || "0" + (i + 1),
          ),
          h("span", { className: "rt-ap-name" }, st.name),
          st.subtitle
            ? h("span", { className: "rt-ap-en" }, st.subtitle)
            : null,
          h("div", { className: "rt-spacer" }),
          st.points > 0
            ? h(
                "span",
                {
                  className: "rt-ap-pts",
                  style: {
                    background: st.color + "22",
                    color: st.color,
                    borderColor: st.color + "66",
                  },
                },
                "+" + st.points,
              )
            : null,
          h(
            "span",
            { className: "rt-ap-cum" },
            "Running total " + st.cumulative + " pts",
          ),
        ),
        h(
          "div",
          { className: "rt-ap-goal", style: { borderLeftColor: st.color } },
          h(
            "span",
            {
              className: "rt-ap-goal-tag",
              style: { color: st.color, borderColor: st.color + "66" },
            },
            "Stage target",
          ),
          h("span", null, st.goal),
        ),
        h(
          "div",
          { className: "rt-ap-result", style: { borderLeftColor: st.color } },
          body,
        ),
        i < stages.length - 1
          ? h(
              "div",
              { className: "rt-ap-trans" },
              h("span", { className: "rt-flow-arrow" }, "▼"),
              st.transition
                ? h("span", { className: "rt-ap-trans-t" }, st.transition)
                : null,
              h(
                "span",
                { className: "rt-ap-trans-t", style: { marginLeft: "auto" } },
                "Running total " + st.cumulative + " pts",
              ),
            )
          : h(
              "div",
              { className: "rt-ap-trans" },
              h("span", { className: "rt-flow-arrow" }, "▼"),
              h(
                "span",
                { className: "rt-ap-trans-t" },
                "Total " + ((summary && summary.points) || 0) + " pts",
              ),
            ),
      );
    };

    /* ── B: horizontal attack chain (the whole thing on one screen) ─────────────────────────────── */
    const stageB = (st, i) =>
      h(
        "div",
        { key: "c" + st.code, className: "rt-ap-col" },
        i > 0 ? h("span", { className: "rt-ap-col-arrow" }, "▶") : null,
        h(
          "div",
          { className: "rt-hcol", style: { borderTopColor: st.color } },
          h(
            "div",
            {
              className: "rt-ap-head",
              style: { borderLeftColor: st.color, padding: "5px 8px" },
            },
            h(
              "span",
              {
                className: "rt-ap-no",
                style: {
                  background: st.color,
                  width: 16,
                  height: 16,
                  fontSize: 10,
                },
              },
              String(i + 1),
            ),
            h(
              "span",
              { className: "rt-ap-name", style: { fontSize: 12 } },
              st.name,
            ),
            h("div", { className: "rt-spacer" }),
            h(
              "span",
              { className: "rt-ap-cum", style: { fontWeight: 700 } },
              st.cumulative,
            ),
          ),
          h("div", { className: "rt-hcol-goal", title: st.goal }, st.goal),
          h(
            "div",
            { className: "rt-hcol-body" },
            st.code === "boundary"
              ? h(
                  "div",
                  null,
                  h(
                    "div",
                    { className: "rt-hcol-hit" },
                    h("span", { className: "rt-hcol-pts" }, "+" + st.points),
                    h(
                      "span",
                      { className: "rt-hcol-name" },
                      "Tunnels " + st.tunnels.length,
                    ),
                  ),
                  st.tunnels
                    .slice(0, 3)
                    .map((t) =>
                      h(
                        "div",
                        { key: "t" + t.id, className: "rt-hcol-sub" },
                        "▸ " + (t.kind || "") + " " + (t.listen || ""),
                      ),
                    ),
                )
              : st.code === "recon"
                ? h(
                    "div",
                    null,
                    h(
                      "div",
                      { className: "rt-hcol-hit" },
                      h("span", { className: "rt-hcol-pts" }, st.assetCount),
                      h("span", { className: "rt-hcol-name" }, "assets scored"),
                    ),
                    st.assets.slice(0, 6).map((a) =>
                      h(
                        "div",
                        {
                          key: "a" + a.id,
                          className: "rt-hcol-sub",
                          title: a.ip + "  +" + a.points + " pts",
                        },
                        (a.scope === "internal" ? "I " : "E ") +
                          a.ip +
                          "  +" +
                          a.points,
                      ),
                    ),
                  )
                : h(
                    "div",
                    null,
                    h(
                      "div",
                      { className: "rt-hcol-hit" },
                      h("span", { className: "rt-hcol-pts" }, "+" + st.points),
                      h(
                        "span",
                        { className: "rt-hcol-name" },
                        st.hits + " hits",
                      ),
                    ),
                    st.items.slice(0, 6).map((x) =>
                      h(
                        "div",
                        {
                          key: "c" + x.id,
                          className: "rt-hcol-sub",
                          title: x.point_name + "  " + (x.target || ""),
                        },
                        h("span", { className: "rt-hcol-pts" }, "+" + x.points),
                        h("span", { className: "rt-hcol-name" }, x.point_name),
                      ),
                    ),
                    st.items.length > 6
                      ? h(
                          "div",
                          { className: "rt-hcol-none" },
                          "…plus " + (st.items.length - 6) + " more",
                        )
                      : null,
                    st.assetCount
                      ? h(
                          "div",
                          { className: "rt-hcol-none" },
                          "Covers " + st.assetCount + " assets",
                        )
                      : null,
                  ),
          ),
        ),
      );

    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Attack chain"),
        h(
          "span",
          { className: "rt-tag", style: { fontSize: 10.5 } },
          "Recon → Internet asset access → Boundary breach → Internal asset access → Target access",
        ),
        summary
          ? h(
              "span",
              { className: "rt-tag rt-tag-live" },
              "Total " + summary.points + " pts",
            )
          : null,
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          {
            className: "rt-btn" + (view === "A" ? " rt-btn-primary" : ""),
            title: "Vertical attack chain: stage by stage, top to bottom",
            onClick: () => setView("A"),
          },
          "Chain A",
        ),
        h(
          "button",
          {
            className: "rt-btn" + (view === "B" ? " rt-btn-primary" : ""),
            title: "Horizontal attack chain: all five stages on one screen",
            onClick: () => setView("B"),
          },
          "Chain B",
        ),
        h(
          "button",
          { className: "rt-btn", disabled: loading, onClick: load },
          loading ? "Loading..." : "Refresh",
        ),
      ),
      err ? h("div", { className: "rt-err" }, err) : null,
      !stages.length && !err && data !== null
        ? h(
            "div",
            { className: "rt-empty" },
            "No scoring records yet. Once you get results, record them with redteam_score_hit and this chain will grow.",
          )
        : view === "A"
          ? h("div", { className: "rt-ap" }, stages.map(stageA))
          : h("div", { className: "rt-ap-h" }, stages.map(stageB)),
    );
  }

  /* ---------------------------------------------------------- Score reproduction report */
  /**
   * Report grouping fallback: when the host only returns flat items, the stage information from scoreChain groups them
   * in attack-chain order. The basis is the score_hit id both sides share -- every scoreChain item carries a stage_code,
   * and every scoreReport item carries the same id. That way, even with an older host or missing stage rows,
   * the report page still renders instead of wrongly reporting "no deliverable results yet".
   */
  function groupByStage(reportItems, chain) {
    const byId = new Map((reportItems || []).map((x) => [x.id, x]));
    const groups = [];
    const stageList = (chain && chain.stages) || [];
    stageList.forEach((st, si) => {
      const items = (st.items || []).map((x) => byId.get(x.id)).filter(Boolean);
      if (items.length === 0) return;
      groups.push({
        code: st.code,
        name: st.name,
        color: st.color || "#64748b",
        ordinal: st.ordinal || si + 1,
        points: st.points || 0,
        cumulative: st.cumulative || 0,
        items,
      });
    });
    /* When scoreChain carries no stage information at all, at least file the score under "Other" rather than letting items vanish */
    const grouped = new Set(
      groups.reduce((acc, g) => acc.concat(g.items.map((x) => x.id)), []),
    );
    const rest = (reportItems || []).filter((x) => !grouped.has(x.id));
    if (rest.length > 0) {
      groups.push({
        code: "other",
        name: "Other scores",
        color: "#64748b",
        ordinal: groups.length + 1,
        points: rest.reduce((n, x) => n + (x.counted ? x.points : 0), 0),
        cumulative: 0,
        items: rest,
      });
    }
    return groups;
  }

  function ReportTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [msg, setMsg] = React.useState(null);
    /* The report collapses per stage: everything open by default, and the collapse state is remembered per target (handy when handing over stage by stage) */
    const collapse = useCollapse("report:" + eng);

    const load = () => {
      if (!eng) return;
      setBusy(true);
      setMsg(null);
      api({ op: "scoreReport", engagement: eng }).then(
        (r) => {
          if (!r || r.ok === false) {
            setBusy(false);
            setErr((r && r.error) || "Generation failed");
            return;
          }
          /* An older host only returns flat items with no stage grouping (or stage rows are missing): group them by attack chain ourselves,
             otherwise the report page wrongly reports "no deliverable results yet". The grouping data comes from scoreChain. */
          if (
            (!r.stages || r.stages.length === 0) &&
            (r.items || []).length > 0
          ) {
            api({ op: "scoreChain", engagement: eng }).then(
              (c) => {
                setBusy(false);
                setErr(null);
                setData(
                  Object.assign({}, r, { stages: groupByStage(r.items, c) }),
                );
              },
              () => {
                setBusy(false);
                setErr(null);
                setData(r);
              },
            );
            return;
          }
          setBusy(false);
          setErr(null);
          setData(r);
        },
        (e) => {
          setBusy(false);
          setErr(String((e && e.message) || e));
        },
      );
    };
    React.useEffect(load, [eng, refreshKey]);

    /* A copy result has to be truthful: when the clipboard API fails (insecure context / lost focus / denied) say so,
         otherwise the user thinks the copy worked and pastes an empty clipboard into Yakit. */
    const copy = (text, label) =>
      copyWithFeedback(text, label, (okFlag, message) => {
        setMsg(okFlag ? { ok: message } : { err: message });
      });
    const download = (text, label) => {
      try {
        const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download =
          "report-" +
          String(label || "score").replace(/[^\w.\-]/g, "_") +
          ".md";
        a.click();
        /* Revoking immediately would cut off the download started by click in some browsers; defer it one tick */
        setTimeout(() => {
          try {
            URL.revokeObjectURL(url);
          } catch {
            /* ignore */
          }
        }, 1000);
        setMsg({ ok: "Downloaded: " + label });
      } catch (e) {
        setMsg({ err: "Download failed: " + ((e && e.message) || e) });
      }
    };

    const items = (data && data.items) || [];
    const stages = (data && data.stages) || [];
    const summary = (data && data.summary) || null;
    const mdText = (data && data.markdown) || "";
    const CIRCLED = [
      "①",
      "②",
      "③",
      "④",
      "⑤",
      "⑥",
      "⑦",
      "⑧",
      "⑨",
      "⑩",
      "⑪",
      "⑫",
      "⑬",
      "⑭",
      "⑮",
      "⑯",
      "⑰",
      "⑱",
      "⑲",
      "⑳",
    ];

    /* One card per item, flat and never collapsed: target -> what we got -> reproduction request (paste straight into Yakit) -> response */
    const card = (x) =>
      h(
        "div",
        { key: "r" + x.id, className: "rt-rep" },
        h(
          "div",
          { className: "rt-rep-head" },
          h("span", { className: "rt-rep-idx" }, String(x.seq)),
          h("span", { className: "rt-rep-name" }, x.point_name),
          h("span", { className: "rt-flow-pts" }, "+" + x.points + " pts"),
          x.nth_of_point > 1
            ? h(
                "span",
                { className: "rt-tag" },
                "#" + x.nth_of_point + " of its kind",
              )
            : null,
          h("div", { className: "rt-spacer" }),
          h(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () =>
                copy(
                  (x.requests || [])
                    .map((v) => v.request || "")
                    .filter(Boolean)
                    .join("\n\n"),
                  "Request #" + x.seq,
                ),
            },
            "Copy request",
          ),
        ),
        h(
          "div",
          { className: "rt-rep-meta" },
          h("span", null, h("b", null, "Target ")),
          h("span", { className: "rt-mono" }, x.target || x.asset_ip || "—"),
        ),
        x.gained
          ? h(
              "div",
              { className: "rt-rep-meta" },
              h("b", null, "Gained "),
              h("span", null, x.gained),
            )
          : null,
        x.vuln
          ? h(
              "div",
              { className: "rt-rep-meta" },
              h("b", null, "Exploited vuln "),
              h(
                "span",
                null,
                [x.vuln.cve, x.vuln.title].filter(Boolean).join(" "),
              ),
            )
          : null,
        x.evidence
          ? h(
              "div",
              { className: "rt-rep-meta" },
              h("b", null, "Result "),
              h("span", null, String(x.evidence).replace(/\n+/g, " ")),
            )
          : null,
        x.recorded_at
          ? h(
              "div",
              { className: "rt-rep-meta" },
              h("b", null, "Acquired "),
              h(
                "span",
                null,
                fmt(x.recorded_at) +
                  (x.recorded_by
                    ? " (" + (ROLE_LABEL[x.recorded_by] || x.recorded_by) + ")"
                    : ""),
              ),
            )
          : null,
        h(ShotStrip, {
          eng: eng,
          shots: x.shots,
          total: x.shot_total,
          title: "Evidence screenshots",
        }),
        /* ── Reproduction steps: action records (with the actual commands and output) + credentials + tunnels + WebShell ─────
           The entire delivery value of the report lives here: how the account and password were obtained, how the tunnel was set up -- the user can follow it and reproduce the work. */
        h(
          "details",
          {
            className: "rt-rep-trace",
            open: x.incomplete === true || (x.steps || []).length === 0,
          },
          h(
            "summary",
            { className: "rt-rep-trace-head", style: { cursor: "pointer" } },
            h(
              "span",
              { className: "rt-rep-trace-title" },
              "Reproduction steps (click to expand)",
            ),
            (x.steps || []).length
              ? h(
                  "span",
                  { className: "rt-tag" },
                  (x.steps || []).length + " actions",
                )
              : null,
            (x.credentials || []).length
              ? h(
                  "span",
                  { className: "rt-tag" },
                  (x.credentials || []).length + " credentials",
                )
              : null,
            (x.tunnels || []).length
              ? h(
                  "span",
                  { className: "rt-tag" },
                  (x.tunnels || []).length + " tunnels",
                )
              : null,
            x.incomplete
              ? h(
                  "span",
                  { className: "rt-tag rt-tag-warn" },
                  "Reproduction material incomplete",
                )
              : h("span", { className: "rt-tag rt-tag-live" }, "Reproducible"),
          ),
          h(
            "div",
            { style: { paddingTop: 6 } },
            x.how ? h("div", { className: "rt-rep-trace-how" }, x.how) : null,
            (x.steps || []).length === 0
              ? h(
                  "div",
                  { className: "rt-rep-missing" },
                  "⚠️ No attack steps attached: there is no saying how this step was done. Add the action with redteam_chain_add (title / detail / tool / result); scoring can also carry point_code + evidence and do it in one go.",
                )
              : (x.steps || []).map((s, si) =>
                  h(
                    "div",
                    { key: "s" + s.id, className: "rt-rep-step" },
                    h(
                      "div",
                      { className: "rt-rep-step-head" },
                      h(
                        "span",
                        { className: "rt-rep-step-no" },
                        String(si + 1),
                      ),
                      h(
                        "span",
                        { className: "rt-rep-step-title" },
                        s.title || "(unnamed action)",
                      ),
                      s.agent
                        ? h(
                            "span",
                            { className: "rt-tag" },
                            ROLE_LABEL[s.agent] || s.agent,
                          )
                        : null,
                      s.stage_code
                        ? h("span", { className: "rt-tag" }, s.stage_code)
                        : null,
                      s.inferred
                        ? h(
                            "span",
                            { className: "rt-tag" },
                            "Inferred from the same asset",
                          )
                        : null,
                      h("div", { className: "rt-spacer" }),
                      s.recorded_at
                        ? h(
                            "span",
                            {
                              style: {
                                fontSize: 11,
                                color: "var(--dsw-alias-label-secondary)",
                              },
                            },
                            fmt(s.recorded_at),
                          )
                        : null,
                    ),
                    s.detail
                      ? h("div", { className: "rt-rep-step-detail" }, s.detail)
                      : null,
                    h(
                      "div",
                      { className: "rt-rep-step-cmd" },
                      h("b", null, "Ran "),
                      s.tool
                        ? h("span", { className: "rt-mono" }, s.tool)
                        : h(
                            "span",
                            {
                              style: {
                                color:
                                  "var(--dsw-alias-state-warn-primary, #f59e0b)",
                              },
                            },
                            "Actual command not recorded (tool of redteam_chain_add)",
                          ),
                    ),
                    s.tool
                      ? h(
                          "div",
                          { style: { marginTop: 3 } },
                          h(
                            "button",
                            {
                              className: "rt-btn",
                              style: { padding: "0 6px", fontSize: 11 },
                              onClick: () =>
                                copy(
                                  String(s.tool),
                                  "Command for step " + (si + 1),
                                ),
                            },
                            "Copy command",
                          ),
                        )
                      : null,
                    s.result
                      ? h(
                          "div",
                          { className: "rt-rep-step-result" },
                          h("b", null, "Result "),
                          String(s.result).replace(/\n+/g, " "),
                        )
                      : null,
                    s.evidence_ref
                      ? h(
                          "div",
                          { className: "rt-rep-step-result" },
                          h("b", null, "Evidence "),
                          h("span", { className: "rt-mono" }, s.evidence_ref),
                        )
                      : null,
                  ),
                ),
            /* Where the account and password came from: the credential's origin + how it was obtained */
            (x.credentials || []).length
              ? h(
                  "div",
                  { className: "rt-rep-src" },
                  h(
                    "div",
                    { className: "rt-rep-src-title" },
                    "Credentials obtained (origin traceable)",
                  ),
                  (x.credentials || []).map((c) =>
                    h(
                      "div",
                      { key: "c" + c.id, className: "rt-kv" },
                      h(
                        "b",
                        { className: "rt-mono", style: { minWidth: 120 } },
                        c.host || "—",
                      ),
                      h(
                        "span",
                        null,
                        (c.username || "(no username)") +
                          " / " +
                          (c.secret_type || "password") +
                          (c.privilege ? " · privilege " + c.privilege : "") +
                          " · source " +
                          (c.source || "unlabeled") +
                          (c.tool
                            ? " · obtained via " +
                              String(c.tool).replace(/\n+/g, " ").slice(0, 160)
                            : ""),
                      ),
                    ),
                  ),
                )
              : null,
            /* how the tunnel was built */
            (x.tunnels || []).length
              ? h(
                  "div",
                  { className: "rt-rep-src" },
                  h(
                    "div",
                    { className: "rt-rep-src-title" },
                    "Tunnels / channels used",
                  ),
                  (x.tunnels || []).map((t) =>
                    h(
                      "div",
                      { key: "t" + t.id, className: "rt-kv" },
                      h(
                        "b",
                        { className: "rt-mono", style: { minWidth: 120 } },
                        (t.kind || "socks5") + " " + (t.listen || ""),
                      ),
                      h(
                        "span",
                        null,
                        "Entry " +
                          (t.entry || "not registered") +
                          (t.reach ? " · reachable " + t.reach : "") +
                          " · target side " +
                          (t.entry_kind || "not declared") +
                          (t.legit === false
                            ? " · ⚠️ not counted as crossing the target boundary"
                            : "") +
                          (t.status ? " · " + t.status : "") +
                          (t.command
                            ? " · command " +
                              String(t.command)
                                .replace(/\n+/g, " ")
                                .slice(0, 160)
                            : ""),
                      ),
                    ),
                  ),
                )
              : null,
            (x.webshells || []).length
              ? h(
                  "div",
                  { className: "rt-rep-src" },
                  h("div", { className: "rt-rep-src-title" }, "WebShell used"),
                  (x.webshells || []).map((w) =>
                    h(
                      "div",
                      { key: "w" + w.id, className: "rt-kv" },
                      h(
                        "b",
                        { className: "rt-mono", style: { minWidth: 120 } },
                        w.shell_type || "shell",
                      ),
                      h(
                        "span",
                        null,
                        (w.url || "") +
                          (w.pass_key ? " · pass/key " + w.pass_key : "") +
                          (w.privilege ? " · privilege " + w.privilege : "") +
                          (w.status ? " · " + w.status : ""),
                      ),
                    ),
                  ),
                )
              : null,
            (x.gaps || []).length
              ? h(
                  "div",
                  { className: "rt-rep-missing" },
                  "⚠️ Reproduction gaps: " + x.gaps.join("; "),
                )
              : null,
          ),
          (x.requests || []).length === 0
            ? h(
                "div",
                { className: "rt-rep-missing" },
                "⚠️ This item has no raw request on record and cannot be reproduced directly -- add one with redteam_http_evidence_add",
              )
            : (x.requests || []).map((r, ri) =>
                h(
                  "div",
                  { key: "q" + ri, className: "rt-rep-req" },
                  h(
                    "div",
                    { className: "rt-rep-req-head" },
                    h(
                      "span",
                      null,
                      "Reproduction request " +
                        (ri + 1) +
                        (r.source === "auto"
                          ? " (auto-matched by target path, please verify)"
                          : ""),
                    ),
                    h(
                      "span",
                      { className: "rt-tag" },
                      (r.method || "GET") +
                        " " +
                        (r.status === null || r.status === undefined
                          ? ""
                          : r.status),
                    ),
                    h("div", { className: "rt-spacer" }),
                    h(
                      "button",
                      {
                        className: "rt-btn",
                        style: { padding: "0 6px", fontSize: 11 },
                        onClick: () =>
                          copy(String(r.request || ""), "request " + (ri + 1)),
                      },
                      "Copy to Yakit",
                    ),
                  ),
                  h(
                    "pre",
                    { className: "rt-rep-http" },
                    r.request ||
                      (r.method || "GET") + " " + (r.url || "") + " HTTP/1.1",
                  ),
                  r.response
                    ? h(
                        "div",
                        null,
                        h(
                          "div",
                          { className: "rt-rep-req-head" },
                          h("span", null, "Response summary"),
                        ),
                        h(
                          "pre",
                          {
                            className: "rt-rep-http",
                            style: { maxHeight: 160 },
                          },
                          String(r.response).slice(0, 1600),
                        ),
                      )
                    : null,
                ),
              ),
          x.note
            ? h(
                "div",
                { className: "rt-rep-meta" },
                h("b", null, "Note "),
                h("span", null, x.note),
              )
            : null,
        ),
      );

    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h(
          "span",
          { style: { fontWeight: 600 } },
          "Attack scoring chain reproduction report",
        ),
        summary
          ? h(
              "span",
              { className: "rt-tag rt-tag-live" },
              "Total " + summary.points + " pts",
            )
          : null,
        summary
          ? h("span", { className: "rt-tag" }, summary.count + " scored items")
          : null,
        summary
          ? h(
              "span",
              {
                className:
                  "rt-tag" + (summary.missingRequests ? "" : " rt-tag-live"),
              },
              summary.withRequests +
                "/" +
                summary.count +
                " items carry a raw request",
            )
          : null,
        summary
          ? h(
              "span",
              {
                className:
                  "rt-tag" +
                  (summary.incomplete ? " rt-tag-warn" : " rt-tag-live"),
                title:
                  "Whether the reproduction chain is complete: attack steps present, actual commands written, vulnerabilities/credentials/tunnels linked",
              },
              "Reproducible " +
                (summary.count - (summary.incomplete || 0)) +
                "/" +
                summary.count,
            )
          : null,
        summary && summary.serviceCappedExcluded
          ? h(
              "span",
              {
                className: "rt-tag rt-tag-warn",
                title:
                  (summary.serviceCapped || [])
                    .map(
                      (x) => (x.service || "") + " | " + (x.point_name || ""),
                    )
                    .join("\n") ||
                  "Duplicate accounts / database privileges on the same asset and port: the service is maxed out, so they score nothing and stay out of the report",
              },
              "Service maxed out, not scored " + summary.serviceCappedExcluded,
            )
          : null,
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          {
            className: "rt-btn",
            disabled: busy || !mdText,
            onClick: () => copy(mdText, "the whole report"),
          },
          "Copy all",
        ),
        h(
          "button",
          {
            className: "rt-btn",
            disabled: busy || !mdText,
            onClick: () => download(mdText, (data && data.target) || eng),
          },
          "Download .md",
        ),
        h(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Generating..." : "Regenerate",
        ),
      ),
      msg
        ? h(
            "div",
            { className: msg.err ? "rt-err" : "rt-foot" },
            msg.err || msg.ok,
          )
        : null,
      err ? h("div", { className: "rt-err" }, err) : null,
      h(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        stages.length
          ? h(
              "div",
              { className: "rt-rep-list" },
              h(
                "div",
                { className: "rt-rep-tools" },
                h(
                  "button",
                  {
                    className: "rt-btn",
                    onClick: () =>
                      collapse.setAll(
                        stages.map((s) => "st:" + s.code),
                        true,
                      ),
                  },
                  "Expand all",
                ),
                h(
                  "button",
                  {
                    className: "rt-btn",
                    onClick: () =>
                      collapse.setAll(
                        stages.map((s) => "st:" + s.code),
                        false,
                      ),
                  },
                  "Collapse all",
                ),
              ),
              stages.map((st) => {
                const open = collapse.isOpen("st:" + st.code, true);
                const toggle = collapse.toggle("st:" + st.code, true);
                return h(
                  "div",
                  { key: "g" + st.code, className: "rt-rep-group" },
                  h(
                    "div",
                    {
                      className: "rt-rep-stage",
                      role: "button",
                      tabIndex: 0,
                      style: { borderLeftColor: st.color },
                      "aria-expanded": open ? "true" : "false",
                      onClick: toggle,
                      onKeyDown: (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggle(e);
                        }
                      },
                    },
                    h("span", { className: "rt-sec-caret" }, open ? "▾" : "▸"),
                    h(
                      "span",
                      {
                        className: "rt-rep-no",
                        style: { background: st.color },
                      },
                      CIRCLED[st.ordinal - 1] || st.ordinal,
                    ),
                    h("span", { className: "rt-rep-stage-name" }, st.name),
                    h(
                      "span",
                      { className: "rt-rep-stage-n" },
                      st.items.length + " items",
                    ),
                    h("div", { className: "rt-spacer" }),
                    h(
                      "span",
                      {
                        className: "rt-rep-pts",
                        style: {
                          background: st.color + "22",
                          color: st.color,
                          borderColor: st.color + "66",
                        },
                      },
                      "+" + st.points + " pts",
                    ),
                    h(
                      "span",
                      { className: "rt-ap-cum" },
                      "Running total " + st.cumulative + " pts",
                    ),
                  ),
                  open
                    ? h("div", { className: "rt-rep-body" }, st.items.map(card))
                    : null,
                );
              }),
            )
          : data === null
            ? h("div", { className: "rt-empty" }, "Loading...")
            : h(
                "div",
                { className: "rt-empty" },
                h("div", null, "No deliverable results yet."),
                h(
                  "div",
                  { style: { marginTop: 6, fontSize: 12 } },
                  "This report only lists results that actually scored; a vulnerability with no score never enters the report. After a result, record it with redteam_score_hit (target asset + what you got) and add redteam_http_evidence_add so it can be reproduced.",
                ),
              ),
      ),
      h(
        "div",
        { className: "rt-foot" },
        h(
          "span",
          null,
          "Scope: only scored results are listed, each with a raw request you can paste into Yakit Repeater",
        ),
      ),
    );
  }

  /* ---------------------------------------------------------- Attack files */
  const FILE_KIND = {
    poc: "POC",
    exp: "EXP",
    script: "Script",
    wordlist: "Wordlist",
    other: "Other",
  };

  function AttackFilesTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [folders, setFolders] = React.useState([]);
    const [err, setErr] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const collapse = useCollapse("files:" + eng);
    const [detail, setDetail] = React.useState(null);

    const load = () => {
      if (!eng) return;
      setBusy(true);
      api({ op: "attackFiles", engagement: eng }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          setFolders(r.items || []);
        },
        (e) => {
          setBusy(false);
          setErr(String((e && e.message) || e));
        },
      );
    };
    React.useEffect(load, [eng, refreshKey]);

    const openFile = (f) => {
      if (detail && detail.id === f.id) {
        setDetail(null);
        return;
      }
      setDetail(null);
      api({ op: "readAttackFile", engagement: eng, id: f.id }).then(
        (r) => {
          if (r && r.ok) setDetail(r);
          else setErr((r && r.error) || "Read failed");
        },
        (e) => setErr(String((e && e.message) || e)),
      );
    };

    const rows = [];
    for (const folder of folders) {
      const fKey = "folder:" + folder.folder;
      const fileNodes = [];
      for (const f of folder.files) {
        fileNodes.push(
          h(
            "div",
            {
              key: "a" + f.id,
              className: "rt-vrow",
              style: {
                gridTemplateColumns: "18px 1.2fr 60px 1.6fr",
                cursor: "pointer",
              },
              role: "button",
              tabIndex: 0,
              onClick: () => openFile(f),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openFile(f);
                }
              },
            },
            h(
              "span",
              { className: "rt-sec-caret" },
              detail && detail.id === f.id ? "▾" : "▸",
            ),
            h("span", { className: "rt-mono" }, f.name),
            h(
              "span",
              null,
              h(
                "span",
                { className: "rt-tag rt-tag-active" },
                FILE_KIND[f.kind] || f.kind || "—",
              ),
            ),
            h(
              "span",
              {
                style: {
                  fontSize: 11.5,
                  color: "var(--dsw-alias-label-secondary)",
                },
                title: f.description || "",
              },
              f.description || "—",
            ),
          ),
        );
        if (!detail || detail.id !== f.id) continue;
        fileNodes.push(
          h(
            "div",
            {
              key: "ad" + f.id,
              className: "rt-vrow",
              style: { cursor: "default", gridTemplateColumns: "1fr" },
            },
            h(
              "div",
              { className: "rt-vdetail" },
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Effect"),
                h("span", null, detail.evidence || "—"),
              ),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Path"),
                h(
                  "span",
                  { className: "rt-mono", style: { wordBreak: "break-all" } },
                  detail.path,
                ),
              ),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Record"),
                h(
                  "span",
                  null,
                  fmt(detail.created_at) +
                    (detail.created_by ? " · " + detail.created_by : ""),
                ),
              ),
              h(
                "pre",
                {
                  className: "rt-md",
                  style: {
                    border: "1px solid var(--dsw-alias-border-l1)",
                    borderRadius: 6,
                    maxHeight: "40vh",
                    padding: "10px 12px",
                  },
                },
                detail.content || "(empty)",
              ),
            ),
          ),
        );
      }
      rows.push(
        h(
          Section,
          {
            key: "sec:" + folder.folder,
            tone: "folder",
            title: folder.folder + "/",
            count: folder.count + " files",
            open: collapse.isOpen(fKey, true),
            onToggle: collapse.toggle(fKey, true),
          },
          fileNodes.length
            ? fileNodes
            : h("div", { className: "rt-atest-meta" }, "(empty)"),
        ),
      );
    }

    const total = folders.reduce((n, f) => n + f.count, 0);
    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Attack files"),
        h(
          "span",
          { className: "rt-tag" },
          folders.length + " targets / " + total + " files",
        ),
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Refreshing..." : "Refresh",
        ),
      ),
      err ? h("div", { className: "rt-err" }, err) : null,
      h(
        "div",
        { className: "rt-table" },
        rows,
        !folders.length
          ? h(
              "div",
              { className: "rt-empty" },
              "No attack files yet (scripts / POCs / EXPs that actually worked show up here, filed per target folder)",
            )
          : null,
      ),
      h(
        "div",
        { className: "rt-foot" },
        h(
          "span",
          null,
          "Directory: attack-files/<IP|URL host|C segment>/ | only files that actually worked are kept",
        ),
      ),
    );
  }

  /* ---------------------------------------------------------- Knowledge base (POC/EXP, globally shared) */
  /**
   * Knowledge base page: search here before you try an Nday/1day. The search box takes CVE / component / keyword / body text;
   * on a hit, expand it and take the full text (copy it and use it); if nothing hits, that means you have to look on the internet or write it yourself, then verify it and put it back.
   * This one is **global**: it does not switch with the target, and a generic POC settled under one target is available to every target afterwards.
   */
  const POC_KIND_LABEL = {
    poc: "POC",
    exp: "EXP",
    script: "Script",
    template: "Template",
    payload: "Payload",
  };
  const POC_SOURCE_LABEL = {
    web: "Internet",
    self: "Hand-written",
    manual: "Manual",
    "nuclei-template": "nuclei template",
    kb: "Knowledge base",
  };

  function KnowledgeTab(props) {
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [msg, setMsg] = React.useState(null);
    const [q, setQ] = React.useState("");
    const [kind, setKind] = React.useState("");
    const [category, setCategory] = React.useState("");
    const [engagement, setEngagement] = React.useState("");
    const [assetTarget, setAssetTarget] = React.useState("");
    const [grouped, setGrouped] = React.useState(true);
    const [verifiedOnly, setVerifiedOnly] = React.useState(false);
    const [openId, setOpenId] = React.useState(null);
    const [detail, setDetail] = React.useState(null);
    const [detailBusy, setDetailBusy] = React.useState(false);
    const [pageError, setPageError] = React.useState(null);
    const seq = React.useRef(0);
    const tplPageSize = 40;

    const query = (over) => {
      const extra = over || {};
      const offset = Object.prototype.hasOwnProperty.call(
        extra,
        "templateOffset",
      )
        ? extra.templateOffset
        : 0;
      const ticket = ++seq.current;
      const params = Object.assign(
        {
          q: q.trim() || undefined,
          kind: kind || undefined,
          category: category || undefined,
          engagement: engagement || undefined,
          asset_target: assetTarget.trim() || undefined,
          verified: verifiedOnly || undefined,
          templateOffset: offset || 0,
          templateLimit: tplPageSize,
        },
        extra,
      );
      setBusy(true);
      setMsg(null);
      setErr(null);
      setPageError(null);
      const fail = (reason) => {
        if (ticket !== seq.current) return;
        setBusy(false);
        setData(null);
        setErr(String(reason || "Read failed"));
      };
      api(Object.assign({ op: "pocSearch" }, params)).then(
        (r) => {
          if (ticket !== seq.current) return;
          if (!r || r.ok === false) return fail(r?.error);
          setBusy(false);
          // When paging does not return the requested position, keep the last confirmed page.
          if (extra.templateOffset != null) {
            const page = r.templates;
            if (
              page?.offset !== offset ||
              !Array.isArray(page.items) ||
              !page.items.length
            ) {
              setPageError(
                "Did not receive the requested page; still showing the previous result.",
              );
              return;
            }
            if (JSON.stringify(page.items) === JSON.stringify(tplItems)) {
              setPageError(
                "The endpoint returned the same page again; still showing the previous result.",
              );
              return;
            }
          }
          setData(r);
        },
        (e) => fail(e?.message || e),
      );
    };
    /* The first page may only carry statistics. */
    React.useEffect(() => {
      query({
        q: undefined,
        kind: undefined,
        category: undefined,
        engagement: undefined,
        asset_target: undefined,
        verified: undefined,
      });
    }, [refreshKey]);

    const open = (id) => {
      if (openId === id) {
        setOpenId(null);
        setDetail(null);
        return;
      }
      setOpenId(id);
      setDetail(null);
      setDetailBusy(true);
      api({ op: "pocGet", id: id }).then(
        (r) => {
          setDetailBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Read failed" });
            return;
          }
          setDetail(r);
        },
        (e) => {
          setDetailBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    /* Same as the report page: await the real result before saying anything */
    const copy = (text, label) =>
      copyWithFeedback(text, label, (okFlag, message) => {
        setMsg(okFlag ? { ok: message } : { err: message });
      });
    const useIt = (row) => {
      api({
        op: "pocUse",
        id: row.id,
        used_on: "marked manually from the console",
      }).then(
        () => {
          setMsg({ ok: "Recorded one reuse: " + row.title });
          query();
        },
        (e) => setMsg({ err: String((e && e.message) || e) }),
      );
    };

    const stats = data?.stats || {};
    const items = Array.isArray(data?.items) ? data.items : [];
    const tpl = data?.templates || {};
    const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : null);
    const fileCount = count(tpl.total);
    const tplItems = Array.isArray(tpl.items) ? tpl.items : [];
    // The file total, category counts and this match count come from different stats; a missing field must not stand in for another.
    const tplByCat = new Map(
      (Array.isArray(tpl.byCategory) ? tpl.byCategory : []).map((c) => [
        c.code,
        count(c.n),
      ]),
    );
    const localCount = (c) => (fileCount === 0 ? 0 : tplByCat.get(c.code));
    const categories = Array.isArray(stats.byCategory) ? stats.byCategory : [];
    const catShown = (c) => {
      const local = localCount(c);
      const stored = count(c.n);
      if (local == null || stored == null) return stored ? "KB " + stored : "—";
      return String(stored + local);
    };
    const tplMatched = count(tpl.matched);
    const tplStart = count(tpl.offset);
    const pageKnown =
      tplMatched != null &&
      tplStart != null &&
      tplStart + tplItems.length <= tplMatched;
    const turnTpl = (next) => {
      const offset = Math.max(0, next);
      query({ templateOffset: offset });
    };

    const card = (x) => {
      const isOpen = openId === x.id;
      const d = isOpen && detail && detail.id === x.id ? detail : null;
      return h(
        "div",
        { key: "p" + x.id, className: "rt-kb" + (isOpen ? " open" : "") },
        h(
          "div",
          {
            className: "rt-kb-head",
            role: "button",
            tabIndex: 0,
            "aria-expanded": isOpen ? "true" : "false",
            onClick: () => open(x.id),
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open(x.id);
              }
            },
          },
          h("span", { className: "rt-sec-caret" }, isOpen ? "▾" : "▸"),
          h(
            "span",
            { className: "rt-kb-kind k-" + (x.kind || "poc") },
            POC_KIND_LABEL[x.kind] || x.kind || "POC",
          ),
          h("span", { className: "rt-kb-title" }, x.title),
          x.cve
            ? h("span", { className: "rt-tag rt-tag-passive" }, x.cve)
            : null,
          x.component ? h("span", { className: "rt-tag" }, x.component) : null,
          x.verified === 1
            ? h("span", { className: "rt-tag rt-tag-live" }, "Verified")
            : h("span", { className: "rt-tag rt-tag-warn" }, "Unverified"),
          h("div", { className: "rt-spacer" }),
          h(
            "span",
            { className: "rt-tag" },
            POC_SOURCE_LABEL[x.source] || x.source || "—",
          ),
          x.hit_count
            ? h("span", { className: "rt-tag" }, "reused " + x.hit_count)
            : null,
        ),
        /* Source line: category · affected versions · created at · source target · discovered asset -- so you see at a glance "when,
             and on which asset of which organization, was this knowledge discovered" */
        h(
          "div",
          { className: "rt-kb-sub" },
          [
            x.category
              ? "category " + (POC_CAT_NAME[x.category] || x.category)
              : null,
            x.versions ? "affected versions " + x.versions : null,
            x.language || null,
            x.tags || null,
            "created " + fmt(x.created_at),
            x.engagement_name || x.engagement_id
              ? "source target " + (x.engagement_name || x.engagement_id)
              : null,
            x.asset_target ? "discovered asset " + x.asset_target : null,
            x.found_by_agent
              ? "found by role " +
                (ROLE_LABEL[x.found_by_agent] || x.found_by_agent)
              : null,
            x.source_url ? "source " + x.source_url : null,
          ]
            .filter(Boolean)
            .join(" · "),
        ),
        isOpen
          ? h(
              "div",
              { className: "rt-kb-body" },
              detailBusy && !d
                ? h("div", { className: "rt-empty" }, "Loading...")
                : null,
              d
                ? h(
                    "div",
                    null,
                    d.usage
                      ? h(
                          "div",
                          { className: "rt-kv" },
                          h("b", null, "Usage"),
                          h("span", { className: "rt-mono" }, d.usage),
                        )
                      : null,
                    d.description
                      ? h(
                          "div",
                          { className: "rt-kv" },
                          h("b", null, "Description"),
                          h("span", null, d.description),
                        )
                      : null,
                    d.verified_note
                      ? h(
                          "div",
                          { className: "rt-kv" },
                          h("b", null, "Verification evidence"),
                          h("span", null, d.verified_note),
                        )
                      : null,
                    d.used_on
                      ? h(
                          "div",
                          { className: "rt-kv" },
                          h("b", null, "Last used"),
                          h("span", null, d.used_on),
                        )
                      : null,
                    d.path
                      ? h(
                          "div",
                          { className: "rt-kv" },
                          h("b", null, "On disk"),
                          h("span", { className: "rt-mono" }, d.path),
                        )
                      : null,
                    h(
                      "div",
                      { className: "rt-kb-actions" },
                      h(
                        "button",
                        {
                          className: "rt-btn",
                          disabled: !d.content,
                          onClick: () => copy(d.content || "", "POC body"),
                        },
                        "Copy body",
                      ),
                      h(
                        "button",
                        { className: "rt-btn", onClick: () => useIt(x) },
                        "Record a reuse",
                      ),
                      d.source_url
                        ? h(
                            "button",
                            {
                              className: "rt-btn",
                              onClick: () => copy(d.source_url, "source link"),
                            },
                            "Copy source",
                          )
                        : null,
                    ),
                    d.content
                      ? h(
                          "pre",
                          { className: "rt-rep-http" },
                          d.content.length > 12000
                            ? d.content.slice(0, 12000) +
                                "\n…(truncated; see the on-disk file for the full content)"
                            : d.content,
                        )
                      : h(
                          "div",
                          { className: "rt-empty" },
                          "This entry has metadata only, no body -- once you have the body, add it with redteam_poc_update",
                        ),
                  )
                : null,
            )
          : null,
      );
    };

    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Knowledge base · POC / EXP"),
        h(
          "span",
          { className: "rt-tag" },
          "Knowledge base " + (count(stats.total) ?? "—"),
        ),
        h(
          "span",
          { className: "rt-tag rt-tag-live" },
          "Verified " + (count(stats.verified) ?? "—"),
        ),
        h(
          "span",
          { className: "rt-tag" },
          "Total reuses " + (count(stats.reused) ?? "—"),
        ),
        (stats.uncategorized || 0) > 0 &&
          (stats.uncategorized || 0) !== stats.total
          ? h(
              "span",
              {
                className: "rt-tag rt-tag-warn",
                title:
                  "These entries are not categorized yet: when the agent fills them in, tag them with the category argument of redteam_poc_add",
              },
              "Uncategorized " + stats.uncategorized,
            )
          : null,
        data
          ? h(
              "span",
              { className: "rt-tag rt-tag-passive" },
              "Local files " + (fileCount ?? "—"),
            )
          : null,
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          {
            className: "rt-btn" + (grouped ? " rt-btn-primary" : ""),
            title: "Group by category / flat display",
            onClick: () => setGrouped(!grouped),
          },
          grouped ? "Group by category" : "Flat display",
        ),
        h(
          "button",
          { className: "rt-btn", disabled: busy, onClick: () => query() },
          busy ? "Searching..." : "Refresh",
        ),
      ),
      /* Category overview: one click filters by that category; see at a glance "how much of each kind of weapon has piled up, and which kinds are still empty" */
      h(
        "div",
        { className: "rt-kb-cats" },
        categories
          .filter(
            (c) =>
              c.n > 0 || localCount(c) > 0 || POC_CAT_ORDER.includes(c.code),
          )
          .map((c) =>
            h(
              "span",
              {
                key: c.code,
                className: "rt-concl-i" + (category === c.code ? " on" : ""),
                title:
                  (c.hint || POC_CAT_NAME[c.code] || c.code) +
                  " · local templates " +
                  (localCount(c) ?? "not provided") +
                  " · knowledge base " +
                  (count(c.n) ?? "not provided") +
                  (c.verified ? " (verified " + c.verified + ")" : ""),
                onClick: () => {
                  const next = category === c.code ? "" : c.code;
                  setCategory(next);
                  query({ category: next || undefined });
                },
              },
              h("b", null, catShown(c)),
              h(
                "span",
                null,
                (POC_CAT_NAME[c.code] || c.code) +
                  (c.verified ? " (verified " + c.verified + ")" : ""),
              ),
            ),
          ),
      ),
      h(
        "div",
        { className: "rt-kb-filter" },
        h("input", {
          className: "rt-input",
          style: { flex: 1, minWidth: 140 },
          placeholder: "Search CVE / component / keyword (body text included)",
          value: q,
          onChange: (e) => setQ(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") query();
          },
        }),
        h(
          "select",
          {
            className: "rt-input",
            style: { maxWidth: 120 },
            value: category,
            onChange: (e) => {
              setCategory(e.target.value);
              query({ category: e.target.value || undefined });
            },
          },
          h("option", { value: "" }, "All categories"),
          POC_CAT_ORDER.map((k) =>
            h("option", { key: k, value: k }, POC_CAT_NAME[k]),
          ),
        ),
        h(
          "select",
          {
            className: "rt-input",
            style: { maxWidth: 120 },
            value: engagement,
            onChange: (e) => {
              setEngagement(e.target.value);
              query({ engagement: e.target.value || undefined });
            },
          },
          h("option", { value: "" }, "All source targets"),
          (Array.isArray(stats.byEngagement) ? stats.byEngagement : []).map(
            (e) =>
              h(
                "option",
                { key: e.engagement, value: e.engagement },
                e.engagement + " (" + e.n + ")",
              ),
          ),
        ),
        h("input", {
          className: "rt-input",
          style: { width: 120 },
          placeholder: "Filter by discovered asset",
          value: assetTarget,
          onChange: (e) => setAssetTarget(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") query();
          },
        }),
        h(
          "select",
          {
            className: "rt-input",
            style: { maxWidth: 110 },
            value: kind,
            onChange: (e) => {
              setKind(e.target.value);
              query({ kind: e.target.value || undefined });
            },
          },
          h("option", { value: "" }, "All kinds"),
          Object.keys(POC_KIND_LABEL).map((k) =>
            h("option", { key: k, value: k }, POC_KIND_LABEL[k]),
          ),
        ),
        h(
          "label",
          { className: "rt-kb-check" },
          h("input", {
            type: "checkbox",
            checked: verifiedOnly,
            onChange: (e) => {
              setVerifiedOnly(e.target.checked);
              query({ verified: e.target.checked || undefined });
            },
          }),
          "Verified only",
        ),
        h(
          "button",
          { className: "rt-btn rt-btn-primary", onClick: () => query() },
          "Search",
        ),
      ),
      msg
        ? h(
            "div",
            { className: msg.err ? "rt-err" : "rt-foot" },
            msg.err || msg.ok,
          )
        : null,
      err
        ? h(
            "div",
            { className: "rt-err", role: "alert" },
            "Knowledge base read failed · " + err,
          )
        : null,
      data && !busy
        ? h(
            "div",
            { className: "rt-foot", role: "status" },
            !Array.isArray(tpl.items)
              ? "Local file details were not received."
              : !tplItems.length && fileCount > 0
                ? "This machine has " +
                  fileCount +
                  " files, but no local records were returned this time."
                : "This page returned " + tplItems.length + " local records.",
            categories.length === 0
              ? "Category statistics were not received."
              : categories.some(
                    (c) => localCount(c) == null || count(c.n) == null,
                  )
                ? 'Category statistics are incomplete. "—" means the total is unknown; "KB" counts only knowledge base records.'
                : null,
          )
        : null,
      pageError
        ? h("div", { className: "rt-err", role: "alert" }, pageError)
        : null,
      !err && data && data.dbPath
        ? h(
            "div",
            { className: "rt-foot", style: { marginBottom: 6, fontSize: 11 } },
            "Knowledge base: " +
              data.dbPath +
              (data.root ? " (root " + data.root + ")" : ""),
          )
        : null,
      h(
        "div",
        { className: "rt-table" },
        (() => {
          if (!grouped) return items.map(card);
          /* Grouped rendering: in the built-in category order, with unknown categories pushed into "Other" at the end */
          const buckets = new Map();
          for (const x of items) {
            const code = POC_CAT_NAME[x.category] ? x.category : "other";
            if (!buckets.has(code)) buckets.set(code, []);
            buckets.get(code).push(x);
          }
          const order = POC_CAT_ORDER.filter((c) => buckets.has(c));
          for (const code of buckets.keys())
            if (!order.includes(code)) order.push(code);
          const out = [];
          for (const code of order) {
            const list = buckets.get(code);
            out.push(
              h(
                "div",
                { key: "g" + code, className: "rt-kb-cat" },
                h(
                  "span",
                  { className: "rt-kb-cat-name" },
                  POC_CAT_NAME[code] || code,
                ),
                h("span", { className: "rt-tag" }, list.length + " entries"),
                h(
                  "span",
                  { className: "rt-tag rt-tag-live" },
                  "Verified " + list.filter((x) => x.verified === 1).length,
                ),
                h("span", { className: "rt-spacer" }),
                h(
                  "span",
                  {
                    style: {
                      fontSize: 11,
                      color: "var(--dsw-alias-label-secondary)",
                    },
                  },
                  "Newest " +
                    fmt(
                      list
                        .map((x) => x.created_at)
                        .filter(Boolean)
                        .sort()
                        .pop(),
                    ),
                ),
              ),
            );
            for (const x of list) out.push(card(x));
          }
          return out;
        })(),
        tplItems.length
          ? h(
              "div",
              { className: "rt-kb-tpl" },
              h(
                "div",
                { className: "rt-ap-sub" },
                pageKnown
                  ? "Local records · " +
                      (tplStart + 1) +
                      "–" +
                      (tplStart + tplItems.length) +
                      " / " +
                      tplMatched
                  : "Local records · this response returned " +
                      tplItems.length +
                      " entries. Paging information is missing or inconsistent, so the page number cannot be confirmed.",
              ),
              tplItems.map((t, i) =>
                h(
                  "div",
                  { key: "t" + tplStart + "-" + i, className: "rt-kb-tpl-row" },
                  h("span", { className: "rt-tag" }, t.severity || "—"),
                  t.category
                    ? h(
                        "span",
                        { className: "rt-tag" },
                        POC_CAT_NAME[t.category] || t.category,
                      )
                    : null,
                  h(
                    "span",
                    { className: "rt-mono rt-kb-tpl-path", title: t.path },
                    t.path,
                  ),
                  h(
                    "span",
                    { className: "rt-kb-tpl-name", title: t.name },
                    t.name || "",
                  ),
                  h(
                    "button",
                    {
                      className: "rt-btn",
                      style: { padding: "0 6px", fontSize: 10.5 },
                      onClick: () =>
                        copy(
                          "nuclei -t " + t.path + " -u <target>",
                          "template command",
                        ),
                    },
                    "Copy command",
                  ),
                ),
              ),
              h(
                "div",
                { className: "rt-kb-actions" },
                h(
                  "button",
                  {
                    className: "rt-btn",
                    disabled:
                      busy || !pageKnown || !!pageError || tplStart <= 0,
                    onClick: () => turnTpl(tplStart - tplPageSize),
                  },
                  "Previous page",
                ),
                h(
                  "button",
                  {
                    className: "rt-btn",
                    disabled:
                      busy ||
                      !pageKnown ||
                      !!pageError ||
                      tplStart + tplItems.length >= tplMatched,
                    onClick: () => turnTpl(tplStart + tplPageSize),
                  },
                  "Next page",
                ),
              ),
              tpl.dir
                ? h(
                    "div",
                    { className: "rt-foot" },
                    h("span", null, "Template directory: " + tpl.dir),
                  )
                : null,
            )
          : null,
        busy
          ? h(
              "div",
              { className: "rt-empty", role: "status" },
              data
                ? "Refreshing; still showing the previous result…"
                : "Loading…",
            )
          : null,
        data && !busy && !items.length && !tplItems.length
          ? h(
              "div",
              { className: "rt-empty" },
              !Array.isArray(data.items)
                ? "No knowledge base list received."
                : stats.total === 0
                  ? "No knowledge base records yet."
                  : "No knowledge base records on this page.",
              tpl.dir
                ? h(
                    "div",
                    {
                      style: { marginTop: 6, fontSize: 11 },
                      className: "rt-mono",
                    },
                    "Template directory: " + tpl.dir,
                  )
                : null,
            )
          : null,
      ),
      h(
        "div",
        { className: "rt-foot" },
        h(
          "span",
          null,
          'Globally shared (across targets) | on disk: pocs/<code>/ | only generic, reusable POC/EXP go here; target-specific scripts belong under "Attack files"',
        ),
      ),
    );
  }

  function EnvironmentCheck() {
    const [report, setReport] = React.useState(null);
    const [selected, setSelected] = React.useState([]);
    const [confirming, setConfirming] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState("");
    const job = report?.job;
    const running = !!job?.running;
    const disabled = busy || running;
    const chosen =
      report?.items.filter((item) => selected.includes(item.id)) || [];

    // Do not call EnvTab.load here. Its normal purpose is to replace the draft.
    const read = async (install = false) => {
      setBusy(true);
      setError("");
      setConfirming(false);
      try {
        const r = await api(
          install
            ? { op: "ordinaryInstall", confirmed: true, ids: selected }
            : { op: "ordinaryCheck" },
        );
        if (!r?.ok || !Array.isArray(r.items) || !Array.isArray(r.checks))
          throw Error(
            r?.error ||
              "The host did not return a self-check result; check the plugin version.",
          );
        setReport(r);
        setSelected(
          r.items.filter((item) => item.installable).map((item) => item.id),
        );
      } catch (e) {
        setError(
          (install
            ? "Install state was not confirmed; run the check again."
            : "Self-check failed. ") + e.message,
        );
        setReport(null);
      } finally {
        setBusy(false);
      }
    };
    React.useEffect(() => {
      if (!running || busy) return;
      const timer = setTimeout(() => read(), 1800);
      return () => clearTimeout(timer);
    }, [running, busy, report]);

    return h(
      "section",
      { className: "rt-card", "aria-label": "Basic environment" },
      h(
        "div",
        { className: "rt-env-head" },
        h(
          "h4",
          null,
          "Basic environment",
          report ? " · " + platformLabel(platformDisplay(report.platform)) : "",
        ),
        h(
          "button",
          { className: "rt-btn", disabled, onClick: () => read() },
          running
            ? "Installing…"
            : busy
              ? "Checking…"
              : "One-click environment check",
        ),
      ),
      h(
        "p",
        { className: "rt-env-note" },
        "Read-only check of the runtime environment and saved configuration on the device running DSH. It does not save the form, run detected commands, or modify the proxy.",
      ),
      error && h("p", { className: "rt-err", role: "alert" }, error),
      report &&
        h(
          React.Fragment,
          null,
          h(
            "div",
            { className: "rt-env-grid" },
            [...report.checks, ...report.items].map((item) =>
              h(
                "div",
                { key: item.label, className: "rt-env-line" },
                item.installable
                  ? h(
                      "label",
                      null,
                      h("input", {
                        type: "checkbox",
                        disabled: disabled || confirming,
                        checked: selected.includes(item.id),
                        onChange: (e) =>
                          setSelected(
                            e.target.checked
                              ? [...selected, item.id]
                              : selected.filter((id) => id !== item.id),
                          ),
                      }),
                      " ",
                      item.label,
                    )
                  : h("span", null, item.label),
                h(
                  "span",
                  {
                    className:
                      "rt-tag " +
                      (item.issue || item.present === false
                        ? "rt-tag-warn"
                        : "rt-tag-live"),
                  },
                  item.detail,
                ),
              ),
            ),
          ),
          h(
            "div",
            { role: "status" },
            running &&
              h(
                "p",
                null,
                "Processing ",
                job.current,
                "; rechecks automatically when done.",
              ),
            job &&
              !running &&
              h("div", { className: "rt-env-note" }, "Latest install results"),
            job?.results.map((result) =>
              h(
                "div",
                {
                  key: result.label,
                  className: result.error ? "rt-err" : "rt-env-note",
                },
                result.label,
                " · ",
                result.error || result.status,
              ),
            ),
            job?.error && h("div", { className: "rt-err" }, job.error),
          ),
          !running &&
            report.items.some((item) => !item.present) &&
            h(
              "p",
              { className: "rt-env-note" },
              report.blocked ||
                "Only check ordinary dependencies that need installing. Not found means the current host did not find that command in common directories or the search path.",
            ),
          !running &&
            report.items.some((item) => item.installable) &&
            (confirming
              ? h(
                  "div",
                  null,
                  h(
                    "p",
                    null,
                    "Will install via ",
                    report.manager,
                    " on the device running DSH: ",
                    chosen.map((item) => item.label).join(", "),
                    ". The package manager may install required dependencies as well. Existing items are skipped, and privileges are not elevated automatically.",
                  ),
                  h(
                    "div",
                    { className: "rt-env-head" },
                    h(
                      "button",
                      {
                        className: "rt-btn",
                        disabled,
                        onClick: () => setConfirming(false),
                      },
                      "Cancel",
                    ),
                    h(
                      "button",
                      {
                        className: "rt-btn rt-btn-primary",
                        disabled: disabled || !chosen.length,
                        onClick: () => read(true),
                      },
                      "Confirm install",
                    ),
                  ),
                )
              : h(
                  "button",
                  {
                    className: "rt-btn rt-btn-primary",
                    style: { marginTop: 8 },
                    disabled: disabled || !chosen.length,
                    onClick: () => setConfirming(true),
                  },
                  "Install selected dependencies (",
                  chosen.length,
                  ")",
                )),
        ),
    );
  }

  /* ---------------------------------------------------------- Environment Setup (Windows / non-Kali) */
  /**
   * Borrowing Z3r0's "system config" idea: paths and keys live in one central config instead of relying on bash/ps1.
   * Persisted to $DSH_HOME/redteam/config.json -- the user fills in absolute tool paths or a whole-package search directory.
   */
  function EnvTab(props) {
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [draft, setDraft] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [msg, setMsg] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [folderPath, setFolderPath] = React.useState("");

    const applyDraftFrom = (r) => {
      const c = (r && r.config) || {};
      setDraft({
        platform: c.platform || "auto",
        toolkitDir: c.toolkitDir || "",
        nucleiTemplatesDir: c.nucleiTemplatesDir || "",
        binDirsText: (c.binDirs || []).join("\n"),
        tools: Object.assign({}, c.tools || {}),
        env: Object.assign(
          { FOFA_KEY: "", REDTEAM_VPS_HOST: "", REDTEAM_VPS_KEY: "" },
          c.env || {},
        ),
        notes: c.notes || "",
      });
      if (c.toolkitDir) setFolderPath(c.toolkitDir);
    };

    const load = () => {
      setBusy(true);
      setMsg(null);
      api({ op: "platformConfigGet" }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
          applyDraftFrom(r);
        },
        (e) => {
          setBusy(false);
          setErr(String((e && e.message) || e));
        },
      );
    };
    React.useEffect(load, [refreshKey]);

    const save = () => {
      if (!draft) return;
      setBusy(true);
      setMsg(null);
      const config = {
        platform: draft.platform,
        toolkitDir: draft.toolkitDir,
        nucleiTemplatesDir: draft.nucleiTemplatesDir,
        binDirs: String(draft.binDirsText || "")
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean),
        tools: draft.tools,
        env: draft.env,
        notes: draft.notes,
        envAdaptConfigured: true,
        envAdaptSkip: false,
      };
      api({ op: "platformConfigSave", config }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Save failed" });
            return;
          }
          setData(r);
          setMsg({
            ok:
              "Saved to " +
              ((r.config && r.config.path) || "$DSH_HOME/redteam/config.json"),
          });
          applyDraftFrom(r);
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    const assignFolder = () => {
      const dir = String(
        folderPath || (draft && draft.toolkitDir) || "",
      ).trim();
      if (!dir) {
        setMsg({ err: "Fill in the folder path where the tools live first" });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({ op: "platformAssignToolkit", dir }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Auto-assign failed" });
            return;
          }
          setData(r);
          applyDraftFrom(r);
          setMsg({
            ok:
              "Assigned " +
              (r.assignedCount || 0) +
              " tools from the folder" +
              (r.nucleiTemplatesDir ? ", and detected nuclei-templates" : ""),
          });
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    const setTool = (id, value) =>
      setDraft((d) =>
        d
          ? Object.assign({}, d, {
              tools: Object.assign({}, d.tools, { [id]: value }),
            })
          : d,
      );
    const setEnv = (key, value) =>
      setDraft((d) =>
        d
          ? Object.assign({}, d, {
              env: Object.assign({}, d.env, { [key]: value }),
            })
          : d,
      );

    const runtime = (data && data.runtime) || {};
    const adapt = (data && data.adapt) || {};
    const tools = (data && data.tools && data.tools.items) || [];
    const found = tools.filter((t) => t.path).length;
    const defaultToolkit =
      (data && data.toolkitDir) || "$DSH_HOME/redteam/toolkit";
    const defaultNuclei =
      (data && data.nucleiTemplatesDir) || defaultToolkit + "/nuclei-templates";

    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Environment Setup"),
        h(
          "span",
          { className: "rt-tag" },
          platformLabel(
            runtime.nodePlatform
              ? platformDisplay(runtime.nodePlatform, data?.config?.platform)
              : runtime.effective || "unknown",
          ),
        ),
        adapt.kali
          ? h("span", { className: "rt-tag rt-tag-live" }, "Kali")
          : null,
        h(
          "span",
          {
            className:
              "rt-tag" + (adapt.ready ? " rt-tag-live" : " rt-tag-warn"),
          },
          adapt.ready ? "Ready · " + (adapt.reason || "") : "Not configured",
        ),
        h(
          "span",
          { className: "rt-tag" + (found ? " rt-tag-live" : " rt-tag-warn") },
          "Tools " + found + "/" + tools.length,
        ),
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Reading..." : "Refresh",
        ),
        h(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            disabled: busy || !draft,
            onClick: save,
          },
          "Save",
        ),
      ),
      h(
        "div",
        { className: "rt-pane", style: { minHeight: 0 } },
        err ? h("div", { className: "rt-err" }, err) : null,
        msg
          ? h(
              "div",
              { className: msg.err ? "rt-err" : "rt-foot" },
              msg.err || msg.ok,
            )
          : null,
        h(EnvironmentCheck),
        h(
          "div",
          {
            className: "rt-card",
            style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.6 },
          },
          adapt.message ||
            "All optional: leave blank to use the default path / auto-discovery. Anything filled in overrides the default. Keys are only needed for recon / reverse shells.",
        ),
        h(
          "div",
          {
            className: "rt-card",
            style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.6 },
          },
          h(
            "div",
            { style: { fontWeight: 600, marginBottom: 6 } },
            "Tool folder -> auto-assign",
          ),
          h(
            "div",
            { style: { marginBottom: 8, opacity: 0.9 } },
            'When all the tools sit in one folder (subfolders included), fill in the path and click "Auto-assign": it writes toolkitDir and matches nmap / nuclei / fscan and friends by file name into the fields below.',
          ),
          h(
            "div",
            { style: { display: "flex", gap: 8, alignItems: "center" } },
            h("input", {
              className: "rt-input",
              style: { flex: 1 },
              placeholder: "e.g. D:\\pentest-tools or /opt/toolkit",
              value: folderPath,
              onChange: (e) => setFolderPath(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") assignFolder();
              },
            }),
            h(
              "button",
              {
                className: "rt-btn rt-btn-primary",
                disabled: busy,
                onClick: assignFolder,
              },
              busy ? "Scanning..." : "Auto-assign",
            ),
          ),
        ),
        data && data.hint
          ? h(
              "div",
              {
                className: "rt-card",
                style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.6 },
              },
              data.hint,
            )
          : null,
        data && data.egress
          ? h(
              "div",
              {
                className: "rt-card",
                style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.55 },
              },
              h(
                "div",
                { style: { fontWeight: 600, marginBottom: 6 } },
                "Egress state (borrowed from Z3r0 egress, read-only)",
              ),
              h(
                "div",
                { className: "rt-mono", style: { fontSize: 11 } },
                "HTTP_PROXY=" + (data.egress.http_proxy || "(empty)"),
              ),
              h(
                "div",
                { className: "rt-mono", style: { fontSize: 11 } },
                "HTTPS_PROXY=" + (data.egress.https_proxy || "(empty)"),
              ),
              h(
                "div",
                { className: "rt-mono", style: { fontSize: 11 } },
                "ALL_PROXY=" + (data.egress.all_proxy || "(empty)"),
              ),
              h(
                "div",
                { className: "rt-mono", style: { fontSize: 11 } },
                "NO_PROXY=" + (data.egress.no_proxy || "(empty)"),
              ),
              h(
                "div",
                { style: { marginTop: 6, opacity: 0.85 } },
                data.egress.note || "",
              ),
            )
          : null,
        !draft
          ? h("div", { className: "rt-empty" }, "Loading...")
          : h(
              "div",
              null,
              h(
                "div",
                { className: "rt-card" },
                h("h4", null, "Platform and directories"),
                h(
                  "div",
                  { style: { display: "grid", gap: 8 } },
                  h(
                    "label",
                    { style: { fontSize: 12 } },
                    "Platform mode",
                    h(
                      "select",
                      {
                        className: "rt-input",
                        style: {
                          display: "block",
                          width: "100%",
                          marginTop: 4,
                        },
                        value: draft.platform,
                        onChange: (e) =>
                          setDraft(
                            Object.assign({}, draft, {
                              platform: e.target.value,
                            }),
                          ),
                      },
                      h(
                        "option",
                        { value: "auto" },
                        "auto (follow this machine, default)",
                      ),
                      h("option", { value: "windows" }, "windows"),
                      h("option", { value: "linux" }, "linux"),
                    ),
                  ),
                  h(
                    "label",
                    { style: { fontSize: 12 } },
                    "Toolkit directory toolkitDir (blank = default)",
                    h("input", {
                      className: "rt-input",
                      style: { display: "block", width: "100%", marginTop: 4 },
                      placeholder: "Default: " + defaultToolkit,
                      value: draft.toolkitDir,
                      onChange: (e) =>
                        setDraft(
                          Object.assign({}, draft, {
                            toolkitDir: e.target.value,
                          }),
                        ),
                    }),
                  ),
                  h(
                    "label",
                    { style: { fontSize: 12 } },
                    "nuclei template directory (blank = auto: toolkit/nuclei-templates)",
                    h("input", {
                      className: "rt-input",
                      style: { display: "block", width: "100%", marginTop: 4 },
                      placeholder: "Default: " + defaultNuclei,
                      value: draft.nucleiTemplatesDir,
                      onChange: (e) =>
                        setDraft(
                          Object.assign({}, draft, {
                            nucleiTemplatesDir: e.target.value,
                          }),
                        ),
                    }),
                  ),
                  h(
                    "label",
                    { style: { fontSize: 12 } },
                    "Tool search directories binDirs (blank = search toolkit + PATH only; one per line)",
                    h("textarea", {
                      className: "rt-input",
                      rows: 4,
                      style: {
                        display: "block",
                        width: "100%",
                        marginTop: 4,
                        fontFamily: "var(--dsw-font-mono, monospace)",
                      },
                      placeholder:
                        "Optional. For example: " +
                        String.fromCharCode(10) +
                        "D:\\tools" +
                        String.fromCharCode(10) +
                        "D:\\pentest-bin",
                      value: draft.binDirsText,
                      onChange: (e) =>
                        setDraft(
                          Object.assign({}, draft, {
                            binDirsText: e.target.value,
                          }),
                        ),
                    }),
                  ),
                ),
              ),
              h(
                "div",
                { className: "rt-card" },
                h(
                  "h4",
                  null,
                  "Keys and VPS (blank = no override; process env vars win)",
                ),
                h(
                  "div",
                  { style: { display: "grid", gap: 8 } },
                  ["FOFA_KEY", "REDTEAM_VPS_HOST", "REDTEAM_VPS_KEY"].map((k) =>
                    h(
                      "label",
                      { key: k, style: { fontSize: 12 } },
                      k + " (optional)",
                      h("input", {
                        className: "rt-input",
                        style: {
                          display: "block",
                          width: "100%",
                          marginTop: 4,
                        },
                        type: k === "FOFA_KEY" ? "password" : "text",
                        placeholder:
                          k === "REDTEAM_VPS_KEY"
                            ? "Leave blank; fill in the absolute path to the private key when needed"
                            : k === "REDTEAM_VPS_HOST"
                              ? "Leave blank; fill in user@host when needed"
                              : "Leave blank; fill it in when you do recon",
                        value: (draft.env && draft.env[k]) || "",
                        onChange: (e) => setEnv(k, e.target.value),
                      }),
                    ),
                  ),
                ),
              ),
              h(
                "div",
                { className: "rt-card" },
                h("h4", null, "Tool executables (blank = auto-discover)"),
                h(
                  "div",
                  {
                    style: {
                      fontSize: 11.5,
                      color: "var(--dsw-alias-label-secondary)",
                      marginBottom: 8,
                    },
                  },
                  "Resolution order: absolute path in this table -> toolkitDir -> binDirs -> PATH. Blank falls back to the default lookup.",
                ),
                tools.map((t) =>
                  h(
                    "div",
                    { key: t.id, style: { marginBottom: 8 } },
                    h(
                      "div",
                      {
                        style: {
                          display: "flex",
                          gap: 8,
                          alignItems: "center",
                          marginBottom: 4,
                        },
                      },
                      h(
                        "span",
                        { style: { fontWeight: 600, minWidth: 88 } },
                        t.label || t.id,
                      ),
                      t.path
                        ? h(
                            "span",
                            { className: "rt-tag rt-tag-live", title: t.path },
                            t.source + " · found",
                          )
                        : h(
                            "span",
                            { className: "rt-tag rt-tag-warn" },
                            "Not found (leave blank until it is installed)",
                          ),
                    ),
                    h("input", {
                      className: "rt-input",
                      style: { width: "100%" },
                      placeholder:
                        "Leave blank to auto-discover: " +
                        (t.names || []).slice(0, 3).join(" / "),
                      value: (draft.tools && draft.tools[t.id]) || "",
                      onChange: (e) => setTool(t.id, e.target.value),
                    }),
                    t.path
                      ? h(
                          "div",
                          {
                            className: "rt-mono",
                            style: {
                              fontSize: 10.5,
                              marginTop: 2,
                              opacity: 0.8,
                            },
                          },
                          t.path,
                        )
                      : null,
                  ),
                ),
              ),
              h(
                "div",
                { className: "rt-card" },
                h("h4", null, "Notes"),
                h("textarea", {
                  className: "rt-input",
                  rows: 3,
                  style: { width: "100%" },
                  placeholder:
                    "Optional. E.g. the tools came from some portable bundle",
                  value: draft.notes,
                  onChange: (e) =>
                    setDraft(
                      Object.assign({}, draft, { notes: e.target.value }),
                    ),
                }),
              ),
              h(
                "div",
                { className: "rt-foot" },
                h(
                  "span",
                  null,
                  "Config file: " +
                    ((data && data.config && data.config.path) ||
                      "$DSH_HOME/redteam/config.json") +
                    " | every blank field falls back to the default",
                ),
              ),
            ),
      ),
    );
  }

  /* ---------------------------------------------------------- Score targets */
  function ScoreTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [openId, setOpenId] = React.useState(null);
    const [form, setForm] = React.useState(null);
    const [msg, setMsg] = React.useState(null);

    const load = () => {
      if (!eng) return;
      setBusy(true);
      api({ op: "scores", engagement: eng }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
        },
        (e) => {
          setBusy(false);
          setErr(String((e && e.message) || e));
        },
      );
    };
    React.useEffect(load, [eng, refreshKey]);

    /* builtin has to travel all the way into the form: the score / name / counting rule of a built-in score item are
         locked by the Scoring Rules, so the UI must grey out the inputs and explain why -- before this it was "you can edit it,
         it says saved, and it reverts on refresh", which users read as a bug. */
    const startEdit = (p) =>
      setForm({
        id: p.id,
        name: p.name,
        category: p.category || "",
        points: p.points,
        description: p.description || "",
        enabled: p.enabled,
        builtin: p.builtin === true,
        src: p.src,
        cap: p.cap,
        rule: p.rule,
      });
    const startNew = () => {
      setForm({
        name: "",
        category: "",
        points: 10,
        description: "",
        enabled: true,
        builtin: false,
      });
      setMsg(null);
    };
    const setField = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));

    const save = () => {
      if (!form || !form.name) {
        setMsg({ err: "The name cannot be empty" });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({ op: "saveScorePoint", engagement: eng, point: form }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Save failed" });
            return;
          }
          /* overridden === false means the backend did **not** accept the submitted score (built-in items are locked by the rule).
             In that case do not just say "saved" -- that sentence makes the user think the score change went through. */
          if (r.overridden === false) {
            setMsg({
              err:
                "Saved the on/off switch. The score was not changed: this is a built-in score item shipped with the Scoring Rules," +
                " whose score / cap / counting rule are locked by the rule (one rule's cap is summed over every score item in the group," +
                " so changing a single item's score lets one hit eat the whole group's cap). To set a custom score, use \"+ New score item\".",
            });
          } else {
            setMsg({ ok: r.note || "Saved" });
          }
          setForm(null);
          load();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };
    const remove = () => {
      if (!form || !form.id) {
        setForm(null);
        return;
      }
      setBusy(true);
      setMsg(null);
      api({ op: "deleteScorePoint", engagement: eng, id: form.id }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Delete failed" });
            return;
          }
          setMsg({ ok: "Deleted" });
          setForm(null);
          setOpenId(null);
          load();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    const summary = (data && data.summary) || {
      achievedPoints: 0,
      pointCount: 0,
      hitPointCount: 0,
      hitCount: 0,
      selfCreatedHits: 0,
      serviceCappedHits: 0,
    };
    const items = (data && data.items) || [];

    /* Render grouped by the 8 categories of the merged edition (the backend already sorted ruleGroups and sorts within a
         group by score ascending). Compatibility: when the backend gives no ruleGroups (older host), fall back to flat. */
    const groups =
      data && data.ruleGroups && data.ruleGroups.length
        ? data.ruleGroups
        : [
            {
              key: "all",
              name: "",
              capSum: 0,
              points: 0,
              counted: 0,
              tiers: items,
            },
          ];
    const rows = [];
    for (const g of groups) {
      if (g.name) {
        rows.push(
          h(
            "div",
            { key: "g-" + g.key, className: "rt-score-group" },
            h("span", null, g.name),
            h(
              "span",
              { className: "rt-sg-sub" },
              g.tiers.length +
                " items" +
                (g.capSum > 0
                  ? " · the per-item caps add up to " +
                    g.capSum +
                    " pts (items are independent and do not accumulate across items)"
                  : ""),
            ),
            h("div", { className: "rt-spacer" }),
            g.points > 0
              ? h(
                  "span",
                  { className: "rt-tag rt-tag-active" },
                  "+" + g.points + " pts",
                )
              : null,
          ),
        );
      }
      for (const p of g.tiers) {
        const achieved = p.hits.length > 0;
        const open = openId === p.id;
        rows.push(
          h(
            "div",
            {
              key: "sp" + p.id,
              className: "rt-score-row",
              role: "button",
              tabIndex: 0,
              onClick: () => setOpenId(open ? null : p.id),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenId(open ? null : p.id);
                }
              },
            },
            h("span", { className: "rt-sec-caret" }, open ? "▾" : "▸"),
            h(
              "span",
              null,
              h(
                "span",
                {
                  className: achieved
                    ? "rt-pri rt-pri-high"
                    : "rt-pri rt-pri-low",
                  style: achieved
                    ? {}
                    : {
                        background: "var(--dsw-alias-bg-layer-2)",
                        color: "var(--dsw-alias-label-secondary)",
                      },
                },
                p.points + " pts",
              ),
            ),
            h(
              "span",
              { title: p.description || "" },
              p.name,
              p.tier
                ? h("span", { className: "rt-scope" }, " " + p.tier)
                : null,
            ),
            /* Hits and cap: how many times this item counted and how much of the cap is used (G3 caps are per item; once maxed it stops accumulating) */
            h(
              "span",
              {
                title:
                  p.capped > 0
                    ? "Counted " +
                      p.counted +
                      " time(s), and " +
                      p.capped +
                      ' more did not score because of "' +
                      (p.scope_label || "Scoring scope") +
                      '" or because the cap was reached'
                    : p.scope_label || "",
              },
              h(
                "span",
                { className: "rt-sec-count" },
                p.hits.length > 0 ? p.counted + " hits" : "No hits",
              ),
              p.cap > 0
                ? h(
                    "span",
                    { className: "rt-scope" },
                    " cap " +
                      (p.cap_used === null ? 0 : p.cap_used) +
                      "/" +
                      p.cap,
                  )
                : null,
            ),
            h(
              "span",
              { style: { textAlign: "right" } },
              p.earned > 0
                ? h(
                    "span",
                    { className: "rt-tag rt-tag-active" },
                    "+" + p.earned + " pts",
                  )
                : h(
                    "span",
                    { style: { color: "var(--dsw-alias-label-secondary)" } },
                    "—",
                  ),
            ),
          ),
        );
        if (!open) continue;
        /* Hit records: one per line -- the first line gives "index + asset + time + copy" and the content wraps on its own line */
        const hitNodes = p.hits.map((hh, hi) =>
          h(
            "div",
            {
              key: "h" + hh.id,
              className:
                "rt-hit-row" +
                (hh.self_created ? " self-created" : "") +
                (hh.capped ? " service-capped" : ""),
            },
            h("span", { className: "rt-hit-idx" }, String(hi + 1)),
            h(
              "span",
              {
                className: "rt-hit-asset",
                title: hh.target || hh.asset_ip || "",
              },
              hh.asset_ip || hh.target || "no asset specified",
            ),
            hh.self_created
              ? h(
                  "span",
                  {
                    className: "rt-tag rt-tag-warn",
                    title:
                      "Self-registered / self-built accounts do not count as scored access; they are process notes only",
                  },
                  "Self-built · no score",
                )
              : null,
            hh.capped
              ? h(
                  "span",
                  {
                    className: "rt-tag rt-tag-warn",
                    title:
                      hh.capped_reason ||
                      "only the highest-scoring hit per asset and port counts, so this one does not score",
                  },
                  "Service maxed out · no score" +
                    (hh.service ? " (" + hh.service + ")" : ""),
                )
              : null,
            hh.shot_count
              ? h(
                  "span",
                  {
                    className: "rt-tag",
                    title:
                      "This hit has evidence screenshots (expand the score item to see representative images)",
                  },
                  "img " + hh.shot_count,
                )
              : null,
            h("span", { className: "rt-hit-time" }, fmt(hh.recorded_at)),
            h(
              "button",
              {
                className: "rt-btn",
                style: { padding: "0 5px", fontSize: 10.5 },
                title: "Copy this hit",
                onClick: (e) => {
                  e.stopPropagation();
                  copyText(
                    (hh.asset_ip || hh.target || "") +
                      "  " +
                      (hh.evidence || ""),
                  );
                },
              },
              "Copy",
            ),
            hh.evidence
              ? h(
                  "span",
                  { className: "rt-hit-txt", title: hh.evidence },
                  String(hh.evidence).replace(/\n+/g, " "),
                )
              : h(
                  "span",
                  { className: "rt-hit-txt none" },
                  "No account/password or result filled in",
                ),
          ),
        );
        rows.push(
          h(
            "div",
            {
              key: "spd" + p.id,
              className: "rt-score-row",
              style: { cursor: "default", gridTemplateColumns: "1fr" },
            },
            h(
              "div",
              { className: "rt-score-detail" },
              p.description
                ? h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Scoring condition"),
                    h("span", null, p.description),
                  )
                : null,
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Status"),
                h(
                  "span",
                  null,
                  (p.enabled ? "enabled" : "disabled") +
                    " · " +
                    p.points +
                    " pts/hit · hits " +
                    p.hits.length +
                    " = " +
                    p.earned +
                    " pts" +
                    (p.self_created
                      ? " (" + p.self_created + " self-built hit(s) not scored)"
                      : "") +
                    (p.capped
                      ? " (" +
                        p.capped +
                        " duplicate hits on a maxed-out service not scored)"
                      : ""),
                ),
              ),
              p.capped
                ? h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Service cap"),
                    h(
                      "span",
                      null,
                      p.service_summary +
                        ' ; account access and database access count only once per "same asset, same port", so capturing the highest-privilege account maxes out that service',
                    ),
                  )
                : null,
              p.hits.length
                ? h(
                    "div",
                    null,
                    h(ShotStrip, {
                      eng: eng,
                      shots: p.shots,
                      total: p.shot_total,
                      title:
                        "Evidence screenshots · " +
                        (p.shot_total || (p.shots || []).length) +
                        " images",
                    }),
                    h(
                      "div",
                      {
                        className: "rt-section",
                        style: { padding: "6px 0 0" },
                      },
                      "Hit records · " +
                        p.hits.length +
                        " (only assets and credentials are kept here; see the report for full reproduction)",
                    ),
                    h("div", { className: "rt-hits" }, hitNodes),
                  )
                : h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Hit records"),
                    h(
                      "span",
                      { style: { color: "var(--dsw-alias-label-secondary)" } },
                      "Nothing yet -- once you take a result, record it with redteam_score_hit: state the target asset + the credentials / access you got",
                    ),
                  ),
              h(
                "div",
                { className: "rt-actions" },
                h(
                  "button",
                  {
                    className: "rt-btn",
                    onClick: (e) => {
                      e.stopPropagation();
                      startEdit(p);
                    },
                  },
                  "Edit",
                ),
              ),
            ),
          ),
        );
      }
    }

    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Score targets"),
        /* Show only the total already taken; no target score and no progress bar */
        h(
          "span",
          {
            style: {
              fontSize: 13,
              color: "var(--dsw-alias-label-secondary)",
              marginLeft: 4,
            },
          },
          "Total",
        ),
        h("span", { className: "rt-total" }, String(summary.achievedPoints)),
        h(
          "span",
          {
            style: { fontSize: 13, color: "var(--dsw-alias-label-secondary)" },
          },
          "pts",
        ),
        h("span", { className: "rt-tag" }, summary.pointCount + " score items"),
        h("span", { className: "rt-tag" }, "Hits " + summary.countedHits),
        summary.selfCreatedHits
          ? h(
              "span",
              {
                className: "rt-tag rt-tag-warn",
                title:
                  "Self-registered / self-created accounts do not count as scored access, they are process notes only (no score, no cap, not in the report)",
              },
              "Self-built, not scored " + summary.selfCreatedHits,
            )
          : null,
        summary.serviceCappedHits
          ? h(
              "span",
              {
                className: "rt-tag rt-tag-warn",
                title:
                  'Account access and database access count only once per "same asset, same port": that service is maxed out, so these duplicate hits do not score (trace only)',
              },
              "Maxed-out service, not scored " + summary.serviceCappedHits,
            )
          : null,
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          { className: "rt-btn", onClick: startNew },
          "+ New score item",
        ),
        h(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Refreshing..." : "Refresh",
        ),
      ),
      msg
        ? h(
            "div",
            { className: msg.err ? "rt-err" : "rt-foot" },
            msg.err || msg.ok,
          )
        : null,
      err ? h("div", { className: "rt-err" }, err) : null,
      form
        ? h(
            "div",
            {
              className: "rt-pane",
              style: {
                flex: "none",
                borderBottom: "1px solid var(--dsw-alias-border-l1)",
              },
            },
            /* Built-in score item (builtin): the score / name / category are locked by the Scoring Rules, so the inputs are greyed out.
             The only thing editable is the on/off switch. That way the UI can no longer produce the "it says saved, then reverts on refresh" confusion. */
            form.builtin
              ? h(
                  "div",
                  { className: "rt-hint", style: { marginBottom: 8 } },
                  h(
                    "b",
                    null,
                    'Built-in score item (from the "Breakthrough Intrusion Scoring Rules (merged edition)")',
                  ),
                  h(
                    "div",
                    { style: { marginTop: 3 } },
                    "The score, cap, counting rule and name are locked by the rule -- one rule's cap is summed over every score item in the group," +
                      " so changing a single item's score lets one hit eat the whole group's cap. Here you can change the on/off switch;" +
                      ' to use a custom score, go back and click "+ New score item".',
                  ),
                  form.src !== null && form.src !== undefined
                    ? h(
                        "div",
                        {
                          style: {
                            marginTop: 3,
                            color: "var(--dsw-alias-label-secondary)",
                          },
                        },
                        "Rule source line " +
                          form.src +
                          (form.rule
                            ? "  ·  cap group rule=" + form.rule
                            : "") +
                          (form.cap > 0
                            ? "  ·  cap " + form.cap + " pts"
                            : "  ·  no cap"),
                      )
                    : null,
                )
              : null,
            h(
              "div",
              { className: "rt-score-form" },
              h("input", {
                className: "rt-input",
                placeholder: "Name (required)",
                value: form.name,
                readOnly: form.builtin === true,
                title: form.builtin
                  ? "The name of a built-in score item is locked by the rule"
                  : "",
                onChange: (e) => setField("name", e.target.value),
              }),
              h("input", {
                className: "rt-input",
                placeholder: "Category, e.g. account access",
                value: form.category,
                readOnly: form.builtin === true,
                title: form.builtin
                  ? "The category of a built-in score item is locked by the rule (it decides which panel group it belongs to)"
                  : "",
                onChange: (e) => setField("category", e.target.value),
              }),
              h("input", {
                className: "rt-input",
                type: "number",
                placeholder: "Score per hit",
                readOnly: form.builtin === true,
                title: form.builtin
                  ? "The score of a built-in score item is locked by the Scoring Rules and cannot be changed here"
                  : "Score for one hit of this kind; each hit adds this score (bounded by that rule's cap)",
                value: form.points,
                onChange: (e) => setField("points", Number(e.target.value)),
              }),
              h(
                "select",
                {
                  className: "rt-input",
                  value: form.enabled ? "1" : "0",
                  onChange: (e) => setField("enabled", e.target.value === "1"),
                },
                h("option", { value: "1" }, "Enabled"),
                h("option", { value: "0" }, "Disabled"),
              ),
            ),
            h("input", {
              className: "rt-input",
              style: {
                width: "100%",
                marginBottom: 6,
                boxSizing: "border-box",
              },
              placeholder: "Scoring condition description",
              value: form.description,
              readOnly: form.builtin === true,
              title: form.builtin
                ? "The clause text of a built-in score item is locked by the rule"
                : "",
              onChange: (e) => setField("description", e.target.value),
            }),
            h(
              "div",
              { className: "rt-actions" },
              h(
                "button",
                {
                  className: "rt-btn rt-btn-primary",
                  disabled: busy,
                  onClick: save,
                },
                "Save",
              ),
              form.id
                ? form.builtin
                  ? h(
                      "button",
                      {
                        className: "rt-btn",
                        disabled: true,
                        title:
                          'A built-in score item cannot be deleted: removing it leaves the panel missing a rule and the report missing a kind of result (and it comes back on the next start anyway). To take it out of scoring, use "disable" instead.',
                      },
                      "Delete (built-in items cannot be deleted)",
                    )
                  : h(
                      "button",
                      { className: "rt-btn", disabled: busy, onClick: remove },
                      "Delete",
                    )
                : null,
              h(
                "button",
                { className: "rt-btn", onClick: () => setForm(null) },
                "Cancel",
              ),
            ),
          )
        : null,
      h(
        "div",
        { className: "rt-table" },
        h(
          "div",
          { className: "rt-score-row head" },
          h("span", null, ""),
          h("span", null, "Score"),
          h("span", null, "Score item (sorted by score, low to high)"),
          h("span", null, "Hits / cap"),
          h("span", { style: { textAlign: "right" } }, "Scored"),
        ),
        rows,
        !items.length
          ? h(
              "div",
              { className: "rt-empty" },
              'No score items yet; click "New score item" in the top right',
            )
          : null,
      ),
    );
  }

  /* ---------------------------------------------------------- Collapse base */
  /**
   * Collapse state is persisted to localStorage per "tab + target" and survives tab switches / refreshes.
   * Only the keys the user explicitly clicked are recorded; anything untouched uses the caller's default.
   */
  const COLLAPSE_KEY = "rt-collapse:";
  const collapseLoad = (prefix) => {
    try {
      const raw = window.localStorage.getItem(COLLAPSE_KEY + prefix);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  };
  const collapseSave = (prefix, value) => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY + prefix, JSON.stringify(value));
    } catch (e) {
      /* private mode etc. */
    }
  };

  /** One hook per tab: isOpen(key, defaultOpen) / toggle(key, defaultOpen) / setAll(keys, open) */
  function useCollapse(prefix) {
    const [state, setState] = React.useState(() => collapseLoad(prefix));
    React.useEffect(() => {
      setState(collapseLoad(prefix));
    }, [prefix]);
    const write = (next) => {
      collapseSave(prefix, next);
      setState(next);
    };
    const isOpen = (key, defaultOpen) => {
      const v = state[key];
      return v === undefined ? defaultOpen !== false : v === true;
    };
    const toggle = (key, defaultOpen) => (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      write(Object.assign({}, state, { [key]: !isOpen(key, defaultOpen) }));
    };
    const setAll = (keys, open) => {
      const next = Object.assign({}, state);
      for (const k of keys) next[k] = open;
      write(next);
    };
    return { isOpen: isOpen, toggle: toggle, setAll: setAll };
  }

  /**
   * content indented 12px with a vertical guide line. always=true means "always visible" (not collapsible).
   */
  function Section(props) {
    const always = props.always === true;
    const open = always || props.open === true;
    const head = h(
      "div",
      {
        className:
          "rt-sec t-" + (props.tone || "target") + (always ? " flat" : ""),
        role: always ? undefined : "button",
        tabIndex: always ? undefined : 0,
        "aria-expanded": always ? undefined : open ? "true" : "false",
        onClick: always ? undefined : props.onToggle,
        onKeyDown: always
          ? undefined
          : (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (props.onToggle) props.onToggle(e);
              }
            },
      },
      h("span", { className: "rt-sec-caret" }, always ? "▍" : open ? "▾" : "▸"),
      props.title
        ? h("span", { className: "rt-sec-title" }, props.title)
        : null,
      props.count !== undefined && props.count !== null
        ? h("span", { className: "rt-sec-count" }, String(props.count))
        : null,
      props.sub ? h("span", { className: "rt-sec-sub" }, props.sub) : null,
      props.right
        ? h("span", { className: "rt-sec-right" }, props.right)
        : null,
    );
    return h(
      "div",
      { className: "rt-sec-wrap" },
      head,
      open && props.children
        ? h("div", { className: "rt-sec-body" }, props.children)
        : null,
    );
  }

  /** Long-text fold (L3): fixed preview height + fade + expand/copy. */
  function Clip(props) {
    const [open, setOpen] = React.useState(false);
    const text = String(
      props.text === undefined || props.text === null ? "" : props.text,
    );
    if (text.trim() === "") return null;
    return h(
      "div",
      { className: "rt-clip" + (open ? " open" : "") },
      h(
        "div",
        { className: "rt-clip-head" },
        props.label
          ? h("span", { className: "rt-clip-label" }, props.label)
          : null,
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          {
            className: "rt-btn",
            style: { padding: "0 6px", fontSize: 11 },
            onClick: (e) => {
              e.stopPropagation();
              copyText(text);
            },
          },
          "Copy",
        ),
        h(
          "button",
          {
            className: "rt-btn",
            style: { padding: "0 6px", fontSize: 11 },
            onClick: (e) => {
              e.stopPropagation();
              setOpen((v) => !v);
            },
          },
          open ? "Collapse" : "Expand",
        ),
      ),
      h("div", { className: "rt-clip-body" }, text),
    );
  }

  /* ---------------------------------------------------------- Current test (live) */
  const TEST_STATUS_LABEL = {
    untested: "Untested",
    testing: "In test",
    tested: "Tested",
    blocked: "Banned",
    abandoned: "Abandoned",
    no_surface: "No attack surface",
  };

  /**
   * Current test page: which host the agent is hitting right now, how far it has got, and what else is queued.
   * Auto-refreshes by polling every 5 seconds; three blocks are collapsible, and "in test" always stays fully expanded.
   */
  function TestingTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [at, setAt] = React.useState(null);
    const [auto, setAuto] = React.useState(true);
    /* Collapse state is remembered per tab + target; the running test stays visible and never collapses */
    const collapse = useCollapse("testing:" + eng);

    /* The 5-second poll needs an in-flight guard: on a slow network or a stuck backend the requests pile up,
         and an old response can overwrite newer state (which shows up as numbers jumping back and forth). */
    const inflight = React.useRef(false);
    const seq = React.useRef(0);
    const load = () => {
      if (!eng || inflight.current) return;
      inflight.current = true;
      const my = ++seq.current;
      api({ op: "activeTests", engagement: eng, limit: 20 })
        .then(
          (r) => {
            if (my !== seq.current)
              return; /* the target was switched: this response is stale, drop it */
            if (!r || r.ok === false) {
              setErr((r && r.error) || "Read failed");
              return;
            }
            setErr(null);
            setData(r);
            setAt(new Date());
          },
          (e) => {
            if (my === seq.current) setErr(String((e && e.message) || e));
          },
        )
        .finally(() => {
          if (my === seq.current) inflight.current = false;
        });
    };
    React.useEffect(() => {
      seq.current += 1;
      load();
    }, [eng, refreshKey]);
    React.useEffect(() => {
      if (!eng || !auto) return undefined;
      const timer = setInterval(load, 5000);
      return () => clearInterval(timer);
    }, [eng, auto, refreshKey]);

    const testing = (data && data.testing) || [];
    const recent = (data && data.recent) || [];
    const queue = (data && data.queue) || [];
    const stats = (data && data.stats) || {};

    /* One card per asset: see at a glance "who is being hit, how far it got, what came back" */
    const card = (a, past) => {
      const chips = [];
      chips.push(
        h(
          "span",
          {
            key: "sc",
            className:
              "rt-scope rt-scope-" +
              (a.scope === "internal" ? "internal" : "external"),
          },
          a.scope === "internal" ? "Internal" : "External",
        ),
      );
      if (a.segment_cidr)
        chips.push(
          h("span", { key: "seg", className: "rt-tag" }, a.segment_cidr),
        );
      if (a.open_ports)
        chips.push(
          h(
            "span",
            { key: "p", className: "rt-tag rt-tag-active" },
            "Open " + a.open_ports + " ports",
          ),
        );
      if (a.vulns)
        chips.push(
          h(
            "span",
            { key: "v", className: "rt-tag rt-tag-live" },
            "Confirmed vulns " + a.vulns,
          ),
        );
      if (a.webshells)
        chips.push(
          h(
            "span",
            { key: "w", className: "rt-tag rt-tag-passive" },
            "WebShell " + a.webshells,
          ),
        );
      if (a.tunnels)
        chips.push(
          h(
            "span",
            { key: "t", className: "rt-tag rt-tag-passive" },
            "Tunnels " + a.tunnels,
          ),
        );
      if (a.priority)
        chips.push(
          h("span", { key: "pr", className: "rt-tag" }, "Ease " + a.priority),
        );
      if (a.blocked_count)
        chips.push(
          h(
            "span",
            {
              key: "b",
              className: "rt-tag",
              style: { color: "#ef4444", borderColor: "#ef444455" },
            },
            "Banned " + a.blocked_count + " times",
          ),
        );
      const noteLines = a.test_notes
        ? String(a.test_notes)
            .split("\n")
            .slice(-3)
            .map((l) => (l.length > 240 ? l.slice(0, 240) + " …" : l))
        : [];
      return h(
        "div",
        { key: "at" + a.id, className: "rt-atest" + (past ? " past" : "") },
        h(
          "div",
          { className: "rt-atest-head" },
          past ? null : h("span", { className: "rt-live-dot" }),
          h("span", { className: "rt-atest-ip" }, a.ip),
          h(
            "span",
            {
              className:
                "rt-tag " + (a.test_status === "testing" ? "rt-tag-live" : ""),
            },
            TEST_STATUS_LABEL[a.test_status] || a.test_status,
          ),
          h("div", { className: "rt-spacer" }),
          h(
            "span",
            {
              style: {
                fontSize: 11,
                color: "var(--dsw-alias-label-secondary)",
              },
            },
            fmt(a.test_updated_at) +
              (a.test_updated_by ? " · " + a.test_updated_by : ""),
          ),
        ),
        chips.length ? h("div", null, chips) : null,
        a.test_surface
          ? h(
              "div",
              { className: "rt-atest-meta" },
              "Attack surface: " + a.test_surface,
            )
          : null,
        a.potential
          ? h(
              "div",
              { className: "rt-atest-meta" },
              "Expected score: " + a.potential,
            )
          : null,
        noteLines.length
          ? h(Clip, { label: "Test records", text: noteLines.join("\n") })
          : null,
      );
    };

    const concl = (label, value, tone) =>
      h(
        "span",
        { key: label, className: "rt-concl-i", style: { cursor: "default" } },
        h("b", null, String(value || 0)),
        h("span", null, label),
      );
    const conclusion = h(
      "div",
      { className: "rt-concl" },
      concl("In test", stats.testing, "live"),
      concl("Pending", stats.untested, ""),
      concl("Tested", stats.tested, ""),
      concl("Given up", (stats.abandoned || 0) + (stats.blocked || 0), ""),
      concl("No attack surface", stats.no_surface, ""),
      h("div", { className: "rt-spacer" }),
      at
        ? h(
            "span",
            {
              style: {
                fontSize: 11,
                color: "var(--dsw-alias-label-secondary)",
              },
            },
            "Updated " + at.toLocaleTimeString("zh-CN", { hour12: false }),
          )
        : null,
      h(
        "button",
        {
          className: "rt-btn",
          style: { padding: "0 7px", fontSize: 11 },
          title: "Expand the recently-touched block and the pending queue",
          onClick: () =>
            collapse.setAll(
              ["testing:" + eng, "recent:" + eng, "queue:" + eng],
              true,
            ),
        },
        "Expand all",
      ),
      h(
        "button",
        {
          className: "rt-btn",
          style: { padding: "0 7px", fontSize: 11 },
          title: "Keep only the in-test block",
          onClick: () =>
            collapse.setAll(
              ["testing:" + eng, "recent:" + eng, "queue:" + eng],
              false,
            ),
        },
        "Collapse all",
      ),
      h(
        "button",
        {
          className: "rt-btn" + (auto ? " rt-btn-primary" : ""),
          style: { padding: "0 7px", fontSize: 11 },
          title: "Auto-refresh every 5 seconds",
          onClick: () => setAuto((x) => !x),
        },
        auto ? "Live · 5s" : "Paused",
      ),
      h(
        "button",
        {
          className: "rt-btn",
          style: { padding: "0 7px", fontSize: 11 },
          onClick: load,
        },
        "Refresh",
      ),
    );

    const body = [];
    /* In test: always visible, fully expanded (not collapsible) */
    body.push(
      h(
        Section,
        {
          key: "testing",
          tone: "test",
          title: "In test",
          count: testing.length + " hosts",
          sub: testing.length
            ? "The agent is hitting these assets right now"
            : "As soon as the agent starts testing an asset it shows up here live",
          open: collapse.isOpen("testing:" + eng, true),
          onToggle: collapse.toggle("testing:" + eng, true),
        },
        testing.length
          ? testing.map((a) => card(a, false))
          : h(
              "div",
              { className: "rt-atest-meta", style: { paddingBottom: 4 } },
              'No asset is currently "in test"',
            ),
      ),
    );

    /* Recently touched (collapsed by default, state remembered) */
    body.push(
      h(
        Section,
        {
          key: "recent",
          tone: "past",
          title: "Recently touched",
          count: recent.length + " hosts",
          sub: "Assets already tested",
          open: collapse.isOpen("recent:" + eng, false),
          onToggle: collapse.toggle("recent:" + eng, false),
        },
        recent.length
          ? recent.map((a) => card(a, true))
          : h("div", { className: "rt-atest-meta" }, "None yet"),
      ),
    );

    /* Pending queue (collapsed by default, state remembered) */
    body.push(
      h(
        Section,
        {
          key: "queue",
          tone: "queue",
          title: "Pending queue",
          count: (data ? data.untested || 0 : 0) + " hosts",
          sub: "Ranks which hosts to hit first by attackability and port count",
          open: collapse.isOpen("queue:" + eng, false),
          onToggle: collapse.toggle("queue:" + eng, false),
        },
        queue.length
          ? queue
              .map((a) => card(a, true))
              .concat([
                h(
                  "div",
                  {
                    key: "queueHint",
                    className: "rt-atest-meta",
                    style: { paddingTop: 4 },
                  },
                  'The full list (with filters and sorting) lives on the "Asset mapping" page',
                ),
              ])
          : h("div", { className: "rt-atest-meta" }, "No pending assets"),
      ),
    );

    return h(
      "div",
      { className: "rt-main" },
      conclusion,
      err ? h("div", { className: "rt-err" }, err) : null,
      data === null && !err
        ? h("div", { className: "rt-empty" }, "Loading...")
        : null,
      h(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        h("div", { style: { padding: "6px 12px 14px" } }, body),
      ),
    );
  }

  /* ---------------------------------------------------------- Sessions and entry points (WebShell / tunnels) */
  /**
   * The usual failure when working an internal network: you get a WebShell or a tunnel, forget to register it, and soon "forget there is still a way in".
   * This tab shows the WebShells and tunnels from the fact store together, with connectivity status, and can make the host side test them with one click.
   */
  function SessionTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [msg, setMsg] = React.useState(null);
    const [copied, setCopied] = React.useState(null);

    const load = () => {
      if (!eng) return;
      api({ op: "sessions", engagement: eng }).then(
        (r) => {
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
        },
        (e) => setErr(String((e && e.message) || e)),
      );
    };
    React.useEffect(load, [eng, refreshKey]);

    const probe = () => {
      setBusy(true);
      setMsg(null);
      api({ op: "probeSessions", engagement: eng, timeoutMs: 6000 }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Check failed" });
            load();
            return;
          }
          const on = (r.webshells || []).filter(
            (x) => x.status === "online",
          ).length;
          const act = (r.tunnels || []).filter(
            (x) => x.status === "active",
          ).length;
          setMsg({
            ok:
              "Check finished: WebShell online " +
              on +
              "/" +
              (r.webshells || []).length +
              ", tunnels usable " +
              act +
              "/" +
              (r.tunnels || []).length,
          });
          load();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    /* Only light the button up as "copied" once the text really reached the clipboard; report failures honestly */
    const copy = (key, text) =>
      copyWithFeedback(text, text, (okFlag, message) => {
        if (!okFlag) {
          setMsg({ err: message });
          return;
        }
        setCopied(key);
        setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
      });

    const markTunnel = (t, status) => {
      setMsg(null);
      api({
        op: "updateTunnel",
        engagement: eng,
        id: t.id,
        patch: { status: status, check_note: "marked manually in the UI" },
      }).then(
        () => load(),
        (e) => setMsg({ err: String((e && e.message) || e) }),
      );
    };
    const markShell = (w, status) => {
      setMsg(null);
      api({
        op: "updateWebshell",
        engagement: eng,
        id: w.id,
        patch: { status: status, check_note: "marked manually in the UI" },
      }).then(
        () => load(),
        (e) => setMsg({ err: String((e && e.message) || e) }),
      );
    };

    const sessCollapse = useCollapse("sessions:" + eng);
    const totals = (data && data.totals) || {};
    const shells = (data && data.webshells) || [];
    const tunnels = (data && data.tunnels) || [];
    const statusDot = (s) =>
      h("span", {
        className:
          s === "online" || s === "active"
            ? "rt-dot-on"
            : s === "unknown" || !s
              ? "rt-dot-unk"
              : "rt-dot-off",
      });
    /* Cards use a uniform "label + value" two-column layout with wrapping for long text -- easier to scan than one dot-separated line */
    const fact = (label, value) =>
      h(
        "div",
        { className: "rt-sess-fact" },
        h("b", null, label),
        h("span", null, value),
      );
    /* Delivery requirement: the shell must be a Behinder/Godzilla encrypted shell (so the user can actually connect), and internal networks must go through a suo5 tunnel */
    const isEncryptedShell = (t) =>
      /behinder|godzilla|\u51b0\u874e|\u54e5\u65af\u62c9/i.test(
        String(t || ""),
      ); // i18n: escaped host-language matcher (behavior unchanged)
    const isSuo5 = (t) => /suo5/i.test(String(t || ""));
    /* Hint bar: just one conclusion sentence plus an expandable how-to (it used to lay out three long explanations flat and drown out the body text) */
    const hint = (key, title, detail) =>
      h(
        "div",
        { key, className: "rt-hint" },
        h("b", null, title),
        h(
          "details",
          { className: "rt-sess-fold", style: { marginTop: 3 } },
          h("summary", null, "How to do it (click to expand)"),
          h("div", { style: { marginTop: 4 } }, detail),
        ),
      );
    const hints = [];
    const badShells = shells.filter((w) => !isEncryptedShell(w.shell_type));
    const legitTunnels = tunnels.filter((t) => t.legit === true);
    if (badShells.length > 0) {
      hints.push(
        hint(
          "h1",
          "There " +
            badShells.length +
            " entry point(s) are not Behinder/Godzilla shells (the user cannot connect, so they do not count as deliverable access)",
          "Re-upload a Behinder shell (behinder) or a Godzilla shell (godzilla) with the webshell-toolkit skill, " +
            "and write shell_type + pass_key into redteam_webshell_add. If the shell is only a temporary relay, say so in the note.",
        ),
      );
    }
    if (tunnels.length > 0 && legitTunnels.length === 0) {
      hints.push(
        hint(
          "h3",
          "All " +
            tunnels.length +
            ' existing channels do not count as "crossing the target boundary" (so there is no boundary / internal breach)',
          "A socks5, frp or proxy opened on your own VPS / self-hosted server is not a tunnel. It has to be a channel started from the target side: " +
            "a reverse shell from the target back to us, an frp/Stowaway client running on the target, or a suo5/HTTP tunnel built through the target's WebShell; describe it with entry_kind when registering.",
        ),
      );
    }
    const activeSuo5 = tunnels.filter(
      (t) => isSuo5(t.kind) && t.status === "active",
    );
    if (shells.length > 0 && activeSuo5.length === 0) {
      hints.push(
        hint(
          "h2",
          "No usable suo5 tunnel yet (the standard channel into an internal network)",
          "Use the suo5-tunnel skill to build a socks5 tunnel through the WebShell above, then register it with redteam_tunnel_add " +
            "(kind=suo5, listen=127.0.0.1:1080, entry=WebShell URL, reach=reachable segment), " +
            'and finally click "Check connectivity" to confirm status=active.',
        ),
      );
    }

    const shellCards = shells.map((w) =>
      h(
        "div",
        { key: "w" + w.id, className: "rt-sess" },
        h(
          "div",
          { className: "rt-sess-head" },
          statusDot(w.status),
          h("span", { className: "rt-sess-title" }, w.url),
          h(
            "span",
            { className: "rt-tag rt-tag-active" },
            w.shell_type || "webshell",
          ),
          isEncryptedShell(w.shell_type)
            ? null
            : h(
                "span",
                { className: "rt-tag rt-tag-warn" },
                "Users cannot connect",
              ),
          w.privilege ? h("span", { className: "rt-tag" }, w.privilege) : null,
          h("div", { className: "rt-spacer" }),
          copied === "cmd" + w.id
            ? h(
                "span",
                { className: "rt-tag", style: { color: "#10b981" } },
                "Copied",
              )
            : h(
                "button",
                {
                  className: "rt-btn",
                  style: { padding: "0 6px", fontSize: 11 },
                  onClick: () => copy("cmd" + w.id, 'curl -s "' + w.url + '"'),
                },
                "Copy URL",
              ),
          h(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => markShell(w, "offline"),
            },
            "Mark failed",
          ),
        ),
        h(
          "div",
          { className: "rt-sess-facts" },
          fact(
            "Type",
            isEncryptedShell(w.shell_type)
              ? "Encrypted shell (Behinder/Godzilla, the user can connect directly)"
              : "Unencrypted shell -- the user cannot connect; use it only as a temporary relay",
          ),
          w.pass_key
            ? fact(
                "Connection password",
                h("span", { className: "rt-mono" }, w.pass_key),
              )
            : null,
          w.asset_ip ? fact("Asset", w.asset_ip) : null,
          w.privilege ? fact("Privilege", w.privilege) : null,
          w.secret_ref
            ? fact(
                "Credential reference",
                h("span", { className: "rt-mono" }, w.secret_ref),
              )
            : null,
          fact(
            "Last check",
            (w.last_check ? fmt(w.last_check) : "not checked") +
              (w.latency_ms !== null && w.latency_ms !== undefined
                ? " (" + w.latency_ms + "ms)"
                : ""),
          ),
          w.check_note ? fact("Check note", w.check_note) : null,
          w.note ? fact("Note", w.note) : null,
        ),
      ),
    );

    const tunnelCards = tunnels.map((t) => {
      const proxy = t.listen ? "socks5://" + t.listen : "";
      const gogoCmd = t.listen
        ? "./gogo -i <internal-CIDR> -m ss --ping -p top2,win,db --proxy " +
          proxy
        : "";
      const fscanCmd = t.listen
        ? "./fscan -h <internal-CIDR> -np -nobr -nopoc -socks5 " +
          t.listen +
          " -o intranet.txt"
        : "";
      return h(
        "div",
        { key: "t" + t.id, className: "rt-sess" },
        h(
          "div",
          { className: "rt-sess-head" },
          statusDot(t.status),
          h(
            "span",
            { className: "rt-sess-title" },
            t.listen || "(no listen address)",
          ),
          h("span", { className: "rt-tag rt-tag-passive" }, t.kind || "tunnel"),
          isSuo5(t.kind)
            ? null
            : h(
                "span",
                { className: "rt-tag rt-tag-warn" },
                "Non-suo5 channel",
              ),
          /* Only a channel crossing the target boundary counts as proof of breach (one opened on your own VPS / self-hosted server does not) */
          t.legit === true
            ? h(
                "span",
                {
                  className: "rt-tag rt-tag-live",
                  title: t.entry_kind_label || "",
                },
                "Target-side channel",
              )
            : t.legit === false
              ? h(
                  "span",
                  {
                    className: "rt-tag rt-tag-warn",
                    title:
                      "A channel opened only on your own VPS / self-hosted server never touches the target -- not a boundary / internal breach",
                  },
                  "Not a breach",
                )
              : h(
                  "span",
                  {
                    className: "rt-tag",
                    title:
                      "entry_kind not declared: say what the target-side end is (target-outbound / target-http / target-agent)",
                  },
                  "To confirm",
                ),
          t.reach
            ? h("span", { className: "rt-tag" }, "Reachable " + t.reach)
            : null,
          h("div", { className: "rt-spacer" }),
          h(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => copy("sock" + t.id, t.listen || ""),
            },
            copied === "sock" + t.id ? "Copied" : "Copy address",
          ),
          t.status === "active"
            ? h(
                "button",
                {
                  className: "rt-btn",
                  style: { padding: "0 6px", fontSize: 11 },
                  onClick: () => markTunnel(t, "down"),
                },
                "Mark failed",
              )
            : h(
                "button",
                {
                  className: "rt-btn",
                  style: { padding: "0 6px", fontSize: 11 },
                  onClick: () => markTunnel(t, "active"),
                },
                "Mark usable",
              ),
        ),
        h(
          "div",
          { className: "rt-sess-facts" },
          fact("Target-side entry", t.entry || "not registered"),
          fact(
            "Crosses boundary",
            t.legit === true
              ? h(
                  "span",
                  { className: "rt-tag rt-tag-live" },
                  t.entry_kind_label || t.entry_kind || "target side confirmed",
                )
              : t.legit === false
                ? h(
                    "span",
                    { className: "rt-tag rt-tag-warn" },
                    "Not a breach (proxy opened on our own VPS only)",
                  )
                : h(
                    "span",
                    { className: "rt-tag" },
                    "entry_kind not declared, pending confirmation",
                  ),
          ),
          t.reach ? fact("Reachable segments", t.reach) : null,
          t.asset_ip ? fact("Asset", t.asset_ip) : null,
          fact(
            "Last check",
            (t.last_check ? fmt(t.last_check) : "not checked") +
              (t.latency_ms !== null && t.latency_ms !== undefined
                ? " (" + t.latency_ms + "ms)"
                : ""),
          ),
          t.check_note ? fact("Check note", t.check_note) : null,
          t.note ? fact("Note", t.note) : null,
        ),
        /* Commands are collapsed by default: the primary information on the card is "does this channel work and where does it lead", so commands expand on demand */
        t.command
          ? h(
              "details",
              { className: "rt-sess-fold" },
              h("summary", null, "Setup command (click to expand / copy)"),
              h(
                "div",
                Object.assign(
                  { className: "rt-code", title: "Click to copy" },
                  clickable(() => copy("c" + t.id, t.command), {
                    label: "Copy command",
                  }),
                ),
                copied === "c" + t.id ? "Copied" : t.command,
              ),
            )
          : null,
        t.status === "active" && t.listen
          ? h(
              "details",
              { className: "rt-sess-fold" },
              h(
                "summary",
                null,
                "Scan through this tunnel (gogo / fscan commands)",
              ),
              h(
                "div",
                { className: "rt-sess-cmd" },
                h(
                  "div",
                  Object.assign(
                    { className: "rt-code", title: "Click to copy" },
                    clickable(() => copy("g" + t.id, gogoCmd), {
                      label: "Copy gogo command",
                    }),
                  ),
                  copied === "g" + t.id ? "Copied" : gogoCmd,
                ),
                h(
                  "div",
                  Object.assign(
                    {
                      className: "rt-code",
                      style: { display: "block", marginTop: 3 },
                      title: "Click to copy",
                    },
                    clickable(() => copy("f" + t.id, fscanCmd), {
                      label: "Copy fscan command",
                    }),
                  ),
                  copied === "f" + t.id ? "Copied" : fscanCmd,
                ),
              ),
            )
          : null,
      );
    });

    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Sessions and entry points"),
        h(
          "span",
          { className: "rt-tag" },
          "WebShell " +
            (totals.webshellsOnline || 0) +
            "/" +
            (totals.webshells || 0) +
            " online",
        ),
        h(
          "span",
          { className: "rt-tag" },
          "Tunnels " +
            (totals.tunnelsActive || 0) +
            "/" +
            (totals.tunnels || 0) +
            " usable",
        ),
        h(
          "span",
          { className: "rt-tag" },
          "Credentials " + (totals.credentials || 0),
        ),
        h(
          "span",
          { className: "rt-tag" },
          "Access sessions " + (totals.access || 0),
        ),
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            disabled: busy,
            onClick: probe,
          },
          busy ? "Checking..." : "Check connectivity",
        ),
        h("button", { className: "rt-btn", onClick: load }, "Refresh"),
      ),
      msg
        ? h(
            "div",
            { className: msg.err ? "rt-err" : "rt-foot" },
            msg.err || msg.ok,
          )
        : null,
      err ? h("div", { className: "rt-err" }, err) : null,
      h(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        !shells.length && !tunnels.length
          ? h(
              "div",
              { className: "rt-empty" },
              h("div", null, "No WebShell or tunnel has been registered yet."),
              h(
                "div",
                { style: { marginTop: 6, fontSize: 12 } },
                "Got a WebShell? use redteam_webshell_add; built a tunnel? use redteam_tunnel_add (suo5 / socks5 / ssh -R); after that the agent can see them with redteam_sessions.",
              ),
            )
          : null,
        hints.length
          ? h("div", { style: { padding: "8px 10px 0" } }, hints)
          : null,
        h(
          Section,
          {
            key: "webshells",
            tone: "queue",
            title: "WebShell",
            count:
              (totals.webshellsOnline || 0) +
              "/" +
              (totals.webshells || 0) +
              " online",
            sub: "Controllable entry points that are up",
            open: sessCollapse.isOpen("shells", true),
            onToggle: sessCollapse.toggle("shells", true),
          },
          shells.length
            ? h(
                "div",
                { className: "rt-sess-grid", style: { padding: 0 } },
                shellCards,
              )
            : h(
                "div",
                { className: "rt-atest-meta" },
                "None yet (register a WebShell with redteam_webshell_add)",
              ),
        ),
        h(
          Section,
          {
            key: "tunnels",
            tone: "test",
            title: "Internal tunnels",
            count:
              (totals.tunnelsActive || 0) +
              "/" +
              (totals.tunnels || 0) +
              " usable",
            sub: "Can be handed to a scanner as a proxy right away",
            open: sessCollapse.isOpen("tunnels", true),
            onToggle: sessCollapse.toggle("tunnels", true),
          },
          tunnels.length
            ? h(
                "div",
                { className: "rt-sess-grid", style: { padding: 0 } },
                tunnelCards,
              )
            : h(
                "div",
                { className: "rt-atest-meta" },
                "None yet (register a tunnel with redteam_tunnel_add once it is up)",
              ),
        ),
      ),
    );
  }

  /* ---------------------------------------------------------- Error boundary */
  /**
   * A render error in one tab only degrades that tab instead of taking down the whole panel: the panel and the sidebar
   * buttons stay usable, and the user can jump back to asset mapping in one click. (Before this, the whole panel block vanishing with dead buttons was exactly what this missing layer caused.)
   */
  class RtBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
      return { error: error };
    }
    componentDidCatch(error) {
      try {
        console.error("[redteam-ui] page render failed:", error);
      } catch (e) {
        /* ignore */
      }
    }
    render() {
      if (this.state.error) {
        const msg =
          this.state.error && this.state.error.message
            ? this.state.error.message
            : String(this.state.error);
        return h(
          "div",
          { className: "rt-pane" },
          h(
            "div",
            { className: "rt-err" },
            "This page failed to render: " + msg,
          ),
          h(
            "button",
            {
              className: "rt-btn",
              onClick: () => {
                this.setState({ error: null });
                setUI({ tab: "assets" });
              },
            },
            "Back to Asset Mapping",
          ),
        );
      }
      return this.props.children;
    }
  }

  /**
   * Agents tab: concurrency slots (at most 3), plus the six roles and their prompts.
   * The main session checks the slots here before dispatching work, so the user can also see at a
   * glance "how many agents can still be started right now".
   */
  function AgentsTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [roles, setRoles] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [concurrency, setConcurrency] = React.useState(null);
    const [busy, setBusy] = React.useState(false);

    const load = () => {
      setBusy(true);
      api({
        op: eng ? "prompts" : "bootstrap",
        engagement: eng || undefined,
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Read failed");
            return;
          }
          setErr(null);
          if (r.roles) setRoles(r.roles);
        },
        (e) => {
          setBusy(false);
          setErr(String((e && e.message) || e));
        },
      );
      /* Concurrency slots are counted from the subagents currently running; the host side reads the subagents registry */
      api({ op: "agentsStatus" }).then(
        (r) => {
          if (r && r.ok !== false) setConcurrency(r);
        },
        () => {},
      );
    };
    React.useEffect(load, [eng, refreshKey]);

    const used = concurrency ? concurrency.used : null;
    const max = concurrency ? concurrency.max : 3;
    return h(
      "div",
      { className: "rt-main" },
      h(
        "div",
        { className: "rt-toolbar" },
        h("span", { style: { fontWeight: 600 } }, "Combat agents"),
        h(
          "span",
          { className: "rt-tag rt-tag-passive" },
          "Concurrency cap " + max,
        ),
        used === null
          ? h("span", { className: "rt-tag" }, "Usage unknown")
          : h(
              "span",
              {
                className:
                  "rt-tag" + (used >= max ? " rt-tag-warn" : " rt-tag-live"),
              },
              "running " + used + " / free " + Math.max(max - used, 0),
            ),
        h("div", { className: "rt-spacer" }),
        h(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Reading…" : "Refresh",
        ),
      ),
      h(
        "div",
        { className: "rt-pane" },
        err ? h("div", { className: "rt-err" }, err) : null,
        h(
          "div",
          { className: "rt-card" },
          h("h4", null, "Concurrency rules (hard constraints)"),
          h(
            "div",
            { style: { fontSize: 12, lineHeight: 1.7 } },
            "· **At most " +
              max +
              " executing agents at once per target**; the main session claims a slot with `redteam_agent_slot` before dispatching, and a full pool is refused outright.",
            h("br"),
            "· **Dispatch one at a time and work them in order by default**; only genuinely independent work runs in parallel.",
            h("br"),
            "· Each session has **its own target binding**: parallel sessions never cross-write reports (subagents inherit the parent session's target).",
          ),
        ),
        h(
          "div",
          { className: "rt-card" },
          h("h4", null, "The six roles"),
          h(
            "div",
            { style: { fontSize: 12, lineHeight: 1.8 } },
            "① Reconnaissance `recon` — collect assets only; make the organization's asset list complete (including edge and unregistered assets)",
            h("br"),
            "② Asset triage `assess` — go item by item, rate how easy each one is to attack, and record every one to the store",
            h("br"),
            "③ Vulnerability discovery `vuln-scan` — check the store for duplicates first → Nday/1day first → unauthorized endpoint probing",
            h("br"),
            "④ Exploitation `exploit` — take server access first (Behinder/Godzilla shell) plus a suo5 tunnel, then hit the other score items",
            h("br"),
            "⑤ Internal network penetration `internal` — go through the tunnel and run ①②③④ against the internal network in sequence",
            h("br"),
            "⑥ Main session `plan` — plans, dispatches, aggregates and reports only; does not do the hands-on work",
          ),
        ),
        h(ConcurrencyCard, { concurrency, onSaved: load }),
        h(
          "div",
          { className: "rt-card" },
          h("h4", null, "Role prompts (stored per target, editable here)"),
          h(
            "div",
            {
              style: {
                fontSize: 11.5,
                color: "var(--dsw-alias-label-secondary)",
                marginBottom: 6,
              },
            },
            "The agent prompts page has been merged into this one; the full editor is below (hit save when done — it only affects the current target).",
          ),
          h(PromptsTab, { engagement: eng, refreshKey: refreshKey }),
        ),
      ),
    );
  }

  function ConcurrencyCard(props) {
    const info = props.concurrency || {};
    const [draft, setDraft] = React.useState("");
    const [busy, setBusy] = React.useState(false);
    const [msg, setMsg] = React.useState(null);
    React.useEffect(() => {
      if (info.max) setDraft(String(info.max));
    }, [info.max]);

    const limit = info.limit || 10;
    const used = typeof info.used === "number" ? info.used : null;
    const source =
      info.source === "settings"
        ? "Set in the panel"
        : info.source === "env"
          ? "Environment variable REDTEAM_MAX_AGENTS"
          : "Default";
    const n = Number(draft);
    const invalid =
      !Number.isFinite(n) || Math.floor(n) !== n || n < 1 || n > limit;
    const save = () => {
      if (invalid) return;
      setBusy(true);
      setMsg(null);
      api({ op: "setAgentsMax", max: n }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Save failed" });
            return;
          }
          setMsg({
            ok:
              "Saved: concurrency cap " +
              r.max +
              " (takes effect immediately, no restart needed)",
          });
          if (props.onSaved) props.onSaved();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };
    return h(
      "div",
      { className: "rt-card" },
      h("h4", null, "Concurrency"),
      h(
        "div",
        { style: { fontSize: 12, lineHeight: 1.8, marginBottom: 8 } },
        "How many **executing agents may run at once per target**. Currently in effect: **" +
          (info.max || "?") +
          "**" +
          (used === null
            ? ""
            : " (running " +
              used +
              ", free " +
              Math.max((info.max || 0) - used, 0) +
              ")") +
          ", source: " +
          source +
          ". Changes **take effect immediately**, no restart needed.",
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            gap: 8,
            alignItems: "center",
            flexWrap: "wrap",
          },
        },
        h("input", {
          className: "rt-input",
          style: { width: 90 },
          type: "number",
          min: 1,
          max: limit,
          value: draft,
          onChange: (e) => setDraft(e.target.value),
        }),
        h(
          "span",
          {
            style: {
              fontSize: 11.5,
              color: "var(--dsw-alias-label-secondary)",
            },
          },
          "Range 1 – " + limit,
        ),
        h(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            disabled: busy || invalid,
            onClick: save,
          },
          busy ? "Saving…" : "Save",
        ),
        msg && msg.err
          ? h(
              "span",
              { style: { fontSize: 12, color: "var(--rt-danger, #d33)" } },
              msg.err,
            )
          : null,
        msg && msg.ok
          ? h(
              "span",
              {
                style: {
                  fontSize: 12,
                  color: "var(--dsw-alias-label-secondary)",
                },
              },
              msg.ok,
            )
          : null,
      ),
      h(
        "div",
        { className: "rt-note", style: { marginTop: 8 } },
        "⚠️ Raising this number does not make things faster: **concurrency and rate limits are shared across the same model API key**, so dispatching too many at once makes them compete," +
          " which shows up as queuing, timeouts, truncated responses and even rate-limit errors — making test results less stable instead (missed checks, work left half done)." +
          " Start at 2–3 and only raise it once you are sure the key's quota is sufficient and the tasks really do not depend on each other.",
      ),
    );
  }

  /**
   * Version display plus the auto-update button.
   *
   * Behavior: on mount, silently check the latest version once (npm registry); if there is a newer
   * one, light the button up as "new version vX"; clicking opens a confirmation dialog (current
   * version / latest version / install location / blockers), and once confirmed the host side runs
   * install → restart dsh web (the page disconnects; refresh after the restart).
   */
  function VersionBar(props) {
    const [info, setInfo] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const [msg, setMsg] = React.useState(null);
    const [countdown, setCountdown] = React.useState(0);
    const countdownRef = React.useRef(null);
    const clearCountdown = React.useCallback(() => {
      if (countdownRef.current) {
        try {
          clearInterval(countdownRef.current);
        } catch {
          /* ignore */
        }
      }
      countdownRef.current = null;
    }, []);
    React.useEffect(() => () => clearCountdown(), [clearCountdown]);
    const closeModal = React.useCallback(() => {
      clearCountdown();
      setCountdown(0);
      setOpen(false);
    }, [clearCountdown]);

    const check = (silent) => {
      if (!silent) setBusy(true);
      api({ op: "updateCheck" }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            /* Dev mode or registry unreachable: show only the current version, no error popup to bother the user */
            if (!silent) setErr((r && r.error) || "Update check failed");
            api({ op: "version" }).then(
              (v) => {
                if (v && v.ok !== false) setInfo(v);
              },
              () => {},
            );
            return;
          }
          setErr(null);
          setInfo(r);
        },
        (e) => {
          setBusy(false);
          if (!silent) setErr(String((e && e.message) || e));
          api({ op: "version" }).then(
            (v) => {
              if (v && v.ok !== false) setInfo(v);
            },
            () => {},
          );
        },
      );
    };
    React.useEffect(() => {
      check(true);
    }, []);

    const apply = () => {
      setBusy(true);
      setMsg(null);
      api({
        op: "updateApply",
        target: (info && info.latest) || undefined,
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: (r && r.error) || "Update failed" });
            return;
          }
          setMsg({
            ok:
              "Installed " +
              (r.installed || "") +
              ", restarting the current host…",
          });
          /* The restart drops this page: count down and tell the user to refresh shortly after */
          setCountdown(6);
          clearCountdown();
          countdownRef.current = setInterval(() => {
            setCountdown((n) => {
              if (n <= 1) {
                clearCountdown();
                window.location.reload();
                return 0;
              }
              return n - 1;
            });
          }, 1000);
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String((e && e.message) || e) });
        },
      );
    };

    const current =
      info && info.current
        ? info.current
        : info && info.plugin
          ? info.plugin.version
          : null;
    const latest = info && info.latest ? info.latest : null;
    const hasNew = !!(info && info.updateAvailable);
    const blockers = (info && info.blockers) || [];
    const notes = (info && info.notes) || [];
    const mode = info && info.install ? info.install.mode : null;

    return h(
      "span",
      { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
      h(
        "span",
        {
          className: "rt-tag" + (hasNew ? " rt-tag-warn" : ""),
          title:
            "Current version " +
            (current || "unknown") +
            (latest ? "\nLatest version " + latest : "") +
            (mode === "dev"
              ? "\nInstall mode: dev (source symlink)"
              : mode === "package"
                ? "\nInstall mode: package"
                : "") +
            (info && info.check_error
              ? "\nCheck failed: " + info.check_error
              : ""),
        },
        "v" + (current || "?"),
      ),
      hasNew
        ? h(
            "button",
            {
              className: "rt-btn rt-btn-primary",
              disabled: busy,
              onClick: () => {
                setOpen(true);
                setMsg(null);
              },
              title:
                "New version " +
                latest +
                " available: click to review and update in one step (restarts the current host)",
            },
            busy ? "Checking…" : "New version v" + latest,
          )
        : h(
            "button",
            {
              className: "rt-btn",
              disabled: busy,
              onClick: () => check(false),
              title: "Check npm again for the latest version",
            },
            busy ? "Checking…" : "Check for updates",
          ),
      open
        ? h(
            "div",
            {
              className: "rt-modal",
              "aria-hidden": "true",
              onClick: closeModal,
            },
            h(
              "div",
              {
                className: "rt-modal-box",
                onClick: (e) => e.stopPropagation(),
              },
              h("h4", { style: { marginTop: 0 } }, "Update RedTeam mode"),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Current version"),
                h("span", null, current || "unknown"),
              ),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Latest version"),
                h("span", null, latest || "unknown"),
              ),
              h(
                "div",
                { className: "rt-kv" },
                h("b", null, "Install mode"),
                h(
                  "span",
                  null,
                  mode === "dev"
                    ? "dev (source symlink)"
                    : mode === "package"
                      ? "package (" +
                        ((info.install && info.install.packageManager) ||
                          "npm") +
                        ")"
                      : "unknown",
                ),
              ),
              info && info.install && info.install.dir
                ? h(
                    "div",
                    { className: "rt-kv" },
                    h("b", null, "Install location"),
                    h("span", { className: "rt-mono" }, info.install.dir),
                  )
                : null,
              blockers.length
                ? h(
                    "div",
                    { className: "rt-hint" },
                    h(
                      "div",
                      { style: { fontWeight: 600, marginBottom: 4 } },
                      "Cannot update right now:",
                    ),
                    blockers.map((b, i) =>
                      h("div", { key: "b" + i }, "· " + b),
                    ),
                  )
                : null,
              notes.length
                ? h(
                    "div",
                    { className: "rt-foot", style: { padding: "4px 0" } },
                    notes.map((n, i) => h("div", { key: "n" + i }, n)),
                  )
                : null,
              h(
                "div",
                {
                  style: {
                    fontSize: 12,
                    color: "var(--dsw-alias-label-secondary)",
                    margin: "8px 0",
                  },
                },
                "How the update runs: install the new version → restart the current host automatically (official exe / community build / dsh web; this page disconnects and reloads on its own after about 5–10 seconds)." +
                  " Before restarting it checks whether any agent is still running and blocks the restart if so.",
              ),
              msg
                ? h(
                    "div",
                    { className: msg.err ? "rt-err" : "rt-foot" },
                    msg.err || msg.ok,
                  )
                : null,
              countdown > 0
                ? h(
                    "div",
                    { className: "rt-foot" },
                    "The host is restarting; the page reloads automatically in " +
                      countdown +
                      " s…",
                  )
                : null,
              h(
                "div",
                {
                  style: {
                    display: "flex",
                    gap: 8,
                    justifyContent: "flex-end",
                    marginTop: 10,
                  },
                },
                h(
                  "button",
                  { className: "rt-btn", onClick: closeModal },
                  "Close",
                ),
                h(
                  "button",
                  {
                    className: "rt-btn rt-btn-primary",
                    disabled: busy || blockers.length > 0 || mode === "dev",
                    title:
                      mode === "dev"
                        ? "Upgrade dev installs through the repository workflow"
                        : blockers.length
                          ? "Resolve the blockers above first"
                          : "Install and restart",
                    onClick: apply,
                  },
                  busy ? "Updating…" : "Update and restart",
                ),
              ),
            ),
          )
        : null,
    );
  }

  /* ---------------------------------------------------------- Persistent panel body */
  /**
   * "Unread" state: keyed by target in localStorage; every 25 seconds it asks the host's consoleDigest
   * (per-tab item count + last update time). Newer than the locally remembered snapshot → that tab gets a red dot;
   * once the user opens that tab the current value is recorded as read and the dot goes away.
   */
  const UNREAD_KEY = "rt-unread:";
  const loadUnread = (eng) => {
    try {
      const raw = window.localStorage.getItem(UNREAD_KEY + eng);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  };
  const saveUnread = (eng, value) => {
    try {
      window.localStorage.setItem(UNREAD_KEY + eng, JSON.stringify(value));
    } catch (e) {
      /* Private mode etc.: still usable without persistence */
    }
  };
  /** Whether this tab has new content since the last look (the count went up, or the newest item is newer than the last view). */
  const digestHasNew = (prev, cur) => {
    if (!cur) return false;
    if (!prev) return true;
    const pc = Number(prev.count || 0);
    const cc = Number(cur.count || 0);
    if (cc > pc) return true;
    const pa = prev.at || "";
    const ca = cur.at || "";
    return ca !== "" && ca !== pa && ca > pa;
  };

  const RT_GEOM_KEY = "rt-dock-geom-v1";
  function clampRtGeom(g) {
    const vw = (typeof window !== "undefined" && window.innerWidth) || 1280;
    const vh = (typeof window !== "undefined" && window.innerHeight) || 800;
    const w = Math.min(
      Math.max(320, Number(g && g.w) || 620),
      Math.max(320, vw),
    );
    const h = Math.min(
      Math.max(240, Number(g && g.h) || 520),
      Math.max(240, vh),
    );
    const x = Math.min(Math.max(0, Number(g && g.x) || 0), Math.max(0, vw - w));
    const y = Math.min(Math.max(0, Number(g && g.y) || 0), Math.max(0, vh - h));
    return { x: x, y: y, w: w, h: h };
  }
  function defaultRtGeom() {
    const vw = (typeof window !== "undefined" && window.innerWidth) || 1280;
    const vh = (typeof window !== "undefined" && window.innerHeight) || 800;
    let w = 620;
    try {
      const saved = Number(window.localStorage.getItem("rt-dock-width"));
      if (Number.isFinite(saved) && saved >= 320 && saved <= 1200) w = saved;
    } catch (e) {
      /* Private mode */
    }
    const h = Math.max(240, Math.min(640, vh - 24));
    return clampRtGeom({ x: Math.max(0, vw - w - 12), y: 12, w: w, h: h });
  }
  function loadRtGeom() {
    try {
      const raw = JSON.parse(
        window.localStorage.getItem(RT_GEOM_KEY) || "null",
      );
      if (raw && typeof raw === "object") return clampRtGeom(raw);
    } catch (e) {
      /* Private mode or bad data */
    }
    return defaultRtGeom();
  }

  function Panel(props) {
    /* embedded: when nested in the dsh-purge outer dock, drop our own collapse / Full Browse / drag bar so they never overlap the outer buttons */
    const embedded = !!(props && props.embedded);
    const st = useUI();
    const [engagements, setEngagements] = React.useState([]);
    const [eng, setEng] = React.useState(null);
    const [snapshot, setSnapshot] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [newName, setNewName] = React.useState("");
    const [geom, setGeom] = React.useState(loadRtGeom);
    const [creating, setCreating] = React.useState(false);
    const [refreshKey, setRefreshKey] = React.useState(0);
    const [digest, setDigest] = React.useState(null);
    const [seen, setSeen] = React.useState(null);

    React.useEffect(() => {
      if (embedded) return undefined;
      try {
        window.localStorage.setItem(RT_GEOM_KEY, JSON.stringify(geom));
      } catch (e) {
        /* Private mode */
      }
    }, [geom, embedded]);
    React.useEffect(() => {
      if (embedded) return undefined;
      const onResize = () => setGeom((g) => clampRtGeom(g));
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, [embedded]);

    const snapshotSeq = React.useRef(0);
    const listSeq = React.useRef(0);
    const [manager, setManager] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState("");
    const [removing, setRemoving] = React.useState(null);
    const [confirmName, setConfirmName] = React.useState("");

    const loadSnapshot = (id) => {
      const seq = ++snapshotSeq.current;
      if (!id) {
        setSnapshot(null);
        return;
      }
      api({ op: "snapshot", engagement: id }).then(
        (r) => {
          if (seq !== snapshotSeq.current) return;
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Load failed");
            return;
          }
          setErr(null);
          setSnapshot(r);
        },
        (e) => {
          if (seq === snapshotSeq.current) setErr(String(e.message || e));
        },
      );
    };
    const syncList = (r, preferred, refresh) => {
      if (!r || !r.ok)
        throw Error(r?.error || "Cannot reach the asset library");
      const list = r.engagements || [];
      setEngagements(list);
      setManager((prev) => prev && { ...prev, engagements: list });
      const id = list.some((x) => x.id === preferred)
        ? preferred
        : r.current || list[0]?.id || null;
      if (id !== eng) {
        setErr(null);
        setSnapshot(null);
        setDigest(null);
        setEng(id);
      }
      if (refresh || id !== eng) loadSnapshot(id);
    };
    const refreshList = async (id) => {
      const seq = ++listSeq.current;
      try {
        const result = await api({ op: "bootstrap" });
        if (seq === listSeq.current) syncList(result, id, true);
      } catch (error) {
        if (seq === listSeq.current) setErr(String(error.message || error));
      }
    };
    React.useEffect(() => {
      refreshList(null);
    }, []);

    const manage = async (action, row = {}) => {
      if (busy) return;
      setBusy(true);
      setNotice("");
      setManager((prev) => prev || { archived: [], warnings: [] });
      try {
        const r = await api({
          op: "manageEngagements",
          action,
          id: row.id,
          token: row.token,
          created_at: row.created_at,
          confirmName: action === "delete" ? confirmName : undefined,
        });
        if (!r?.ok)
          throw Error(
            r?.error || "Cannot manage targets; check the plugin version",
          );
        ++listSeq.current;
        syncList(r, eng, false);
        setManager(r);
        setRemoving(null);
        setConfirmName("");
        setNotice(
          {
            archive: "Archived; you can restore it below.",
            restore: "Restored to the target list.",
            delete: "This archive was permanently deleted.",
          }[action] || "",
        );
      } catch (error) {
        setNotice(String(error.message || error));
      } finally {
        setBusy(false);
      }
    };
    const actionButton = (label, onClick, danger, disabled) =>
      h(
        "button",
        {
          type: "button",
          className: "rt-btn",
          disabled: busy || !!disabled,
          onClick,
          style: danger
            ? { color: "var(--dsw-alias-error-primary, #d14343)" }
            : undefined,
        },
        label,
      );
    const rowStyle = {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      alignItems: "center",
      padding: "5px 0",
    };
    const managerView =
      manager &&
      h(
        "section",
        {
          "aria-label": "Target management",
          style: {
            padding: "8px 14px",
            maxHeight: "48%",
            overflowY: "auto",
            flexShrink: 0,
            overflowWrap: "anywhere",
            borderBottom: "1px solid var(--dsw-alias-border-l1)",
          },
        },
        h(
          "div",
          { style: rowStyle },
          h("strong", null, "Target management"),
          h(
            "span",
            { style: { flex: 1 } },
            "Archives keep all files. Stop related tasks first.",
          ),
          actionButton("Refresh list", () => manage("list")),
        ),
        h("div", { role: "status" }, busy ? "Working…" : notice),
        manager.warnings.map((w) => h("div", { key: w, role: "alert" }, w)),
        manager.engagements?.map((item) =>
          h(
            "div",
            { key: item.id, style: rowStyle },
            h(
              "span",
              { style: { flex: 1 } },
              item.name,
              item.id === eng ? " · current" : "",
            ),
            actionButton("Archive", () => manage("archive", item)),
          ),
        ),
        h("strong", null, "Archived · " + manager.archived.length),
        manager.archived.map((item) =>
          h(
            "div",
            { key: item.token, style: rowStyle },
            h(
              "span",
              { style: { flex: 1 } },
              item.name,
              " · ",
              new Date(item.archived_at).toLocaleString(),
            ),
            actionButton("Restore", () => manage("restore", item)),
            removing !== item.token
              ? actionButton(
                  "Delete permanently",
                  () => {
                    setConfirmName("");
                    setRemoving(item.token);
                  },
                  true,
                )
              : h(
                  "div",
                  { style: { width: "100%" } },
                  h(
                    "div",
                    null,
                    "Permanently deletes this archive's database, configuration, run records and reports; this cannot be undone. Shared materials are kept.",
                  ),
                  h(
                    "div",
                    { style: rowStyle },
                    h("input", {
                      className: "rt-input",
                      "aria-label": "Confirm target name",
                      placeholder: "Type the full name: " + item.name,
                      value: confirmName,
                      onChange: (e) => setConfirmName(e.target.value),
                      disabled: busy,
                    }),
                    actionButton("Cancel", () => setRemoving(null)),
                    actionButton(
                      "Confirm permanent delete",
                      () => manage("delete", item),
                      true,
                      confirmName !== item.name,
                    ),
                  ),
                ),
          ),
        ),
      );

    const openEngagement = (nameArg) => {
      const name = String(nameArg || newName).trim();
      if (!name) return;
      setCreating(true);
      api({ op: "openEngagement", name: name }).then(
        (r) => {
          setCreating(false);
          if (!r || r.ok === false) {
            setErr((r && r.error) || "Create failed");
            return;
          }
          setNewName("");
          refreshList(r.engagement && r.engagement.id);
        },
        (e) => {
          setCreating(false);
          setErr(String((e && e.message) || e));
        },
      );
    };

    /** Refresh: re-fetch the roster/snapshot and make the current tab fetch its data again. */
    const refreshAll = () => {
      setRefreshKey((k) => k + 1);
      refreshList(eng);
    };

    const trackPointer = (e, move) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const up = () => {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
      };
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
    };
    const startDrag = (e) => {
      if (
        e.target &&
        e.target.closest &&
        e.target.closest("button,a,input,select,textarea,label")
      )
        return;
      const sx = e.clientX;
      const sy = e.clientY;
      const ox = geom.x;
      const oy = geom.y;
      trackPointer(e, (ev) =>
        setGeom((g) =>
          clampRtGeom({
            x: ox + (ev.clientX - sx),
            y: oy + (ev.clientY - sy),
            w: g.w,
            h: g.h,
          }),
        ),
      );
    };
    const startResizeLeft = (e) => {
      const sx = e.clientX;
      const ox = geom.x;
      const ow = geom.w;
      trackPointer(e, (ev) => {
        const dx = ev.clientX - sx;
        setGeom((g) => clampRtGeom({ x: ox + dx, y: g.y, w: ow - dx, h: g.h }));
      });
    };
    const startResizeRight = (e) => {
      const sx = e.clientX;
      const ow = geom.w;
      trackPointer(e, (ev) =>
        setGeom((g) =>
          clampRtGeom({ x: g.x, y: g.y, w: ow + (ev.clientX - sx), h: g.h }),
        ),
      );
    };
    const startResizeBottom = (e) => {
      const sy = e.clientY;
      const oh = geom.h;
      trackPointer(e, (ev) =>
        setGeom((g) =>
          clampRtGeom({ x: g.x, y: g.y, w: g.w, h: oh + (ev.clientY - sy) }),
        ),
      );
    };
    const startResizeCorner = (e) => {
      const sx = e.clientX;
      const sy = e.clientY;
      const ow = geom.w;
      const oh = geom.h;
      trackPointer(e, (ev) =>
        setGeom((g) =>
          clampRtGeom({
            x: g.x,
            y: g.y,
            w: ow + (ev.clientX - sx),
            h: oh + (ev.clientY - sy),
          }),
        ),
      );
    };

    /* Switching target: reload that target's unread snapshot and pull the digest once right away */
    React.useEffect(() => {
      if (!eng) {
        setDigest(null);
        setSeen(null);
        return undefined;
      }
      setSeen(loadUnread(eng));
      let alive = true;
      let digestInflight = false;
      const tick = () => {
        if (digestInflight)
          return; /* The previous round has not come back yet, skip this one instead of piling requests up */
        digestInflight = true;
        api({ op: "consoleDigest", engagement: eng })
          .then(
            (r) => {
              if (alive && r && r.ok !== false && r.sections)
                setDigest(r.sections);
            },
            () => {
              /* Network error: do not break the loop, just wait for the next round */
            },
          )
          .finally(() => {
            digestInflight = false;
          });
      };
      tick();
      const timer = window.setInterval(tick, 25000);
      return () => {
        alive = false;
        window.clearInterval(timer);
      };
    }, [eng, refreshKey]);

    /**
     * Opening a tab means its content has been seen: record the current digest as read.
     * Never read (the very first time the panel opens) does not count as new — otherwise the board
     * lights up with red dots and you can no longer tell "where the new stuff is".
     */
    const markTabSeen = React.useCallback(
      (tab) => {
        if (!eng) return;
        setSeen((prev) => {
          const base =
            prev ||
            (() => {
              const fresh = {};
              for (const [k, v] of Object.entries(digest || {}))
                fresh[k] = { count: Number(v.count || 0), at: v.at || null };
              return fresh;
            })();
          const next = Object.assign({}, base);
          const cur = digest && digest[tab];
          if (cur)
            next[tab] = { count: Number(cur.count || 0), at: cur.at || null };
          saveUnread(eng, next);
          return next;
        });
      },
      [eng, digest],
    );

    const unreadOf = (tab) => {
      if (!eng || !digest) return false;
      if (!seen) return false;
      return digestHasNew(seen[tab], digest[tab]);
    };

    const stats = (snapshot && snapshot.stats) || {};
    const tabs = [
      ["assets", "Asset Mapping"],
      ["env", "Environment Setup"],
      ["agents", "Agents"],
      ["sessions", "Sessions & Tunnels"],
      ["findings", "Findings"],
      ["chain", "Attack Chain"],
      ["scores", "Score Targets"],
      ["report", "Report"],
      ["knowledge", "Knowledge Base"],
      ["skills", "Skills Library"],
    ];
    const full = isFullWindow();
    const openFull = () => {
      try {
        window.open(
          window.location.href.split("#")[0] + "#redteam-full",
          "_blank",
          "noopener",
        );
      } catch (e) {
        setErr("Cannot open a new window: " + ((e && e.message) || e));
      }
    };
    const exitFull = () => {
      /* Prefer closing the window opened by script; if it will not close, fall back to the normal sidebar UI */
      try {
        window.close();
      } catch (e) {
        /* A window that was not opened by script cannot be closed */
      }
      try {
        if (window.location.hash) {
          window.location.hash = "";
          window.location.reload();
        }
      } catch (e) {
        /* ignore */
      }
    };
    React.useEffect(() => {
      if (!full) return undefined;
      const onKey = (e) => {
        if (e.key === "Escape") exitFull();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [full]);

    let body;
    if (err) body = h("div", { className: "rt-err" }, err);
    /* Global pages: viewable even without a target (Knowledge Base / Environment Setup / Skills Library / Agents overview) */
    else if (st.tab === "knowledge")
      body = h(KnowledgeTab, { refreshKey: refreshKey });
    else if (st.tab === "env") body = h(EnvTab, { refreshKey: refreshKey });
    else if (st.tab === "skills")
      body = h(SkillsTab, { refreshKey: refreshKey });
    else if (st.tab === "agents" || st.tab === "prompts")
      body = h(AgentsTab, { engagement: eng, refreshKey: refreshKey });
    else if (!eng) {
      body = h(
        "div",
        { className: "rt-pane" },
        h(
          "div",
          { className: "rt-card" },
          h("h4", null, "No targets yet"),
          h(
            "div",
            {
              style: {
                fontSize: 12,
                color: "var(--dsw-alias-label-secondary)",
                marginBottom: 8,
              },
            },
            "Enter the name of the organization targeted by the red team exercise to create an exercise and start asset mapping.",
          ),
          h(
            "div",
            { style: { display: "flex", gap: 8 } },
            h("input", {
              className: "rt-input",
              style: { flex: 1 },
              placeholder: "e.g. Example Technologies Ltd.",
              value: newName,
              onChange: (e) => setNewName(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") openEngagement();
              },
            }),
            h(
              "button",
              {
                className: "rt-btn rt-btn-primary",
                disabled: creating,
                onClick: () => openEngagement(),
              },
              creating ? "Creating…" : "Create target",
            ),
          ),
        ),
      );
    } else if (st.tab === "assets")
      body = h(AssetsTab, {
        engagement: eng,
        snapshot: snapshot,
        refreshKey: refreshKey,
        onRefresh: refreshAll,
        onData: () => loadSnapshot(eng),
      });
    else if (st.tab === "testing")
      body = h(AssetsTab, {
        engagement: eng,
        snapshot: snapshot,
        refreshKey: refreshKey,
        onRefresh: refreshAll,
        onData: () => loadSnapshot(eng),
      });
    else if (st.tab === "sessions")
      body = h(SessionTab, { engagement: eng, refreshKey: refreshKey });
    else if (st.tab === "findings")
      body = h(FindingsTab, { engagement: eng, refreshKey: refreshKey });
    else if (st.tab === "chain")
      body = h(ChainTab, { engagement: eng, refreshKey: refreshKey });
    else if (st.tab === "report")
      body = h(ReportTab, { engagement: eng, refreshKey: refreshKey });
    else if (st.tab === "attackfiles")
      body = h(FindingsTab, { engagement: eng, refreshKey: refreshKey });
    else if (st.tab === "scores")
      body = h(ScoreTab, { engagement: eng, refreshKey: refreshKey });
    else body = h("div", { className: "rt-empty" }, "Unknown tab");

    const shellProps = full
      ? { className: "rt-full", style: { display: "flex" } }
      : embedded
        ? {
            className: "rt-dock rt-embedded",
            "data-open": "1",
            style: { width: "100%", display: "flex" },
          }
        : {
            className: "rt-dock",
            "data-open": st.open ? "1" : "0",
            style: {
              left: geom.x + "px",
              top: geom.y + "px",
              right: "auto",
              bottom: "auto",
              width: geom.w + "px",
              height: geom.h + "px",
              display: st.open ? "flex" : "none",
            },
          };

    return h(
      "div",
      shellProps,
      full || embedded
        ? null
        : h("div", {
            className: "rt-grip",
            title: "Drag to resize width",
            onMouseDown: startResizeLeft,
          }),
      full || embedded
        ? null
        : h("div", {
            className: "rt-resize-r",
            title: "Drag to resize width",
            onMouseDown: startResizeRight,
          }),
      full || embedded
        ? null
        : h("div", {
            className: "rt-resize-b",
            title: "Drag to resize height",
            onMouseDown: startResizeBottom,
          }),
      full || embedded
        ? null
        : h("div", {
            className: "rt-resize-c",
            title: "Drag to resize",
            onMouseDown: startResizeCorner,
          }),
      h(
        "div",
        {
          className: "rt-head",
          onMouseDown: full || embedded ? undefined : startDrag,
          title: full || embedded ? undefined : "Hold and drag the panel",
        },
        embedded
          ? null
          : h(
              "div",
              { className: "rt-title" },
              h("span", { className: "rt-dot" }),
              full ? "Drill Bench · Full Browse" : "Drill Bench",
              full
                ? h(
                    "span",
                    { className: "rt-tag", style: { marginLeft: 6 } },
                    "Separate window",
                  )
                : null,
            ),
        h(
          "select",
          {
            className: "rt-input rt-eng-select",
            style: {
              maxWidth: embedded ? "100%" : "170px",
              minWidth: embedded ? "160px" : undefined,
              flex: embedded ? "1 1 200px" : undefined,
            },
            disabled: busy || creating,
            value: eng || "",
            onChange: (e) => {
              ++listSeq.current;
              setEng(e.target.value);
              loadSnapshot(e.target.value);
              /* Sync the "current target": the native skill directory resolves the skills root from it */
              api({
                op: "activateEngagement",
                engagement: e.target.value,
              }).catch(() => {});
            },
          },
          h(
            "option",
            { value: "", disabled: true },
            engagements.length ? "Select a target" : "No targets yet",
          ),
          engagements.map((x) =>
            h(
              "option",
              { key: x.id, value: x.id },
              x.name || x.id || "Untitled",
            ),
          ),
        ),
        actionButton(
          manager ? "Close management" : "Manage targets",
          () => {
            if (!manager) manage("list");
            else {
              setManager(null);
              setRemoving(null);
              setConfirmName("");
            }
          },
          false,
          creating,
        ),
        h("div", { className: "rt-spacer" }),
        embedded ? null : h(VersionBar, null),
        full
          ? h(
              "button",
              {
                className: "rt-btn",
                title: "Back to the normal sidebar UI (or press Esc)",
                onClick: exitFull,
              },
              "Exit Full Browse",
            )
          : null,
        embedded
          ? null
          : h(
              "button",
              {
                className: "rt-btn",
                title:
                  "Refresh the roster, the snapshot and the current page's data",
                onClick: refreshAll,
              },
              "Refresh",
            ),
        full || embedded
          ? null
          : h(
              "button",
              {
                className: "rt-btn",
                title: "Open the full console in a new browser window",
                onClick: openFull,
              },
              "Full Browse",
            ),
        full || embedded
          ? null
          : h(
              "button",
              {
                className: "rt-btn",
                title: "Collapse the panel",
                onClick: () => setUI({ open: false }),
              },
              "Collapse",
            ),
      ),
      managerView,
      /* The tab strip uses the standard tablist/tab roles, so screen readers announce "which tab, whether it is selected".
           Keyboard users can Tab in and switch with Enter/Space (supplied by clickable). */
      h(
        "div",
        { className: "rt-tabs", role: "tablist" },
        tabs.map((t) => {
          const activate = () => {
            markTabSeen(t[0]);
            setUI({ tab: t[0] });
            /* Force the current page to fetch its data again, so switching tabs never shows the previous page's cached visuals */
            setRefreshKey((k) => k + 1);
          };
          return h(
            "div",
            Object.assign({}, clickable(activate, { label: t[1] }), {
              key: t[0],
              className: "rt-tab" + (st.tab === t[0] ? " on" : ""),
              role: "tab",
              "aria-selected": st.tab === t[0] ? "true" : "false",
              title: unreadOf(t[0])
                ? t[1] + ": new content, open it and the red dot goes away"
                : t[1],
            }),
            t[1],
            unreadOf(t[0])
              ? /* The red dot is purely visual: give screen readers a text alternative */
                h("span", {
                  className: "rt-tab-dot",
                  "aria-label": "New content",
                })
              : null,
          );
        }),
      ),
      h(
        "div",
        { className: "rt-body", key: "body-" + st.tab },
        h(RtBoundary, { key: st.tab }, body),
      ),
      h(
        "div",
        { className: "rt-foot" },
        h("span", null, "C segments " + (stats.segments || 0)),
        h(
          "span",
          null,
          "Assets " +
            (stats.assets || 0) +
            " (live " +
            (stats.liveAssets || 0) +
            ")",
        ),
        h("span", null, "Ports " + (stats.openPorts || 0)),
        h("span", null, "Fingerprints " + (stats.fingerprints || 0)),
        h("span", null, "Vulns " + (stats.vulns || 0)),
        h(
          "span",
          null,
          "Passive/active " +
            (stats.passiveSignals || 0) +
            "/" +
            (stats.activeSignals || 0),
        ),
        h("div", { className: "rt-spacer" }),
        full
          ? h(
              "span",
              null,
              'Press Esc or click "Exit Full Browse" in the top-right corner to go back to the sidebar UI',
            )
          : null,
        h(
          "span",
          null,
          "SQLite · " +
            (snapshot && snapshot.engagement ? snapshot.engagement.name : ""),
        ),
      ),
    );
  }

  /* ---------------------------------------------------------- Entry buttons */
  function SidebarButton(props) {
    const st = useUI();
    return h(
      "button",
      {
        className: "rt-icon-btn" + (st.open ? " on" : ""),
        title: "RedTeam console (docked in the right sidebar)",
        onClick: () => setUI({ open: !st.open }),
      },
      h("span", { style: { fontSize: 14 } }, "⛨"),
      props.wide ? h("span", null, "RedTeam") : null,
    );
  }

  function HeaderButton() {
    const st = useUI();
    return h(
      "button",
      {
        className: "rt-hbtn" + (st.open ? " on" : ""),
        title: "RedTeam console (docked in the right sidebar)",
        onClick: () => setUI({ open: !st.open }),
      },
      "⛨ RedTeam",
    );
  }

  /** Sidebar "Full Browse": open the full console in a new browser window (the current window is unaffected). */
  function FullButton(props) {
    const open = () => {
      try {
        window.open(
          window.location.href.split("#")[0] + "#redteam-full",
          "_blank",
          "noopener",
        );
      } catch {
        /* Blocked by the browser */
      }
    };
    return h(
      "button",
      {
        className: "rt-icon-btn",
        title:
          "Full Browse: open the full console in a new window (the current window is unaffected; press Esc in the new window to exit)",
        onClick: open,
      },
      h("span", { style: { fontSize: 14 } }, "⛶"),
      props.wide ? h("span", null, "Full Browse") : null,
    );
  }

  /* ---------------------------------------------------------- Plugin entry */
  /** The only hard dependency: the slot registry. */
  const inject = ["slots"];

  /**
   * Inject the styles plus three slots. The style tag and the width variable are removed along with the fiber on unmount.
   * @param ctx - client root context.
   */
  function applyDrillParts() {
    return {
      CSS: CSS,
      Panel: Panel,
      setUI: setUI,
      useUI: useUI,
      isFullWindow: isFullWindow,
      setDockWidth: setDockWidth,
    };
  }

  exports.inject = inject;
  return applyDrillParts();
})();
