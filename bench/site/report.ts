import { budgets, categories, type Device, type Row, type groupFindings } from "./scores";

type ReportRow = Row & { reusedFrom?: string };

export type Report = {
  config: { build: string; browser: string; node: string; lighthouse: string; runs: number; concurrency: number; devices: Device[]; paths: string[] };
  started: string;
  updated: string;
  budgets: typeof budgets;
  available: number;
  excluded: Record<string, string>;
  rows: ReportRow[];
  findings: ReturnType<typeof groupFindings>;
};

const escape = Bun.escapeHTML;
const labels = ["Performance", "Accessibility", "Best practices", "SEO", "Agentic Browsing", "FCP", "LCP", "TBT", "CLS", "JS", "CSS", "Transfer", "Requests"];
const columnCount = labels.length + 2;
const ms = (n: number) => Math.round(n) + " ms";
const kb = (n: number) => (n / 1024).toFixed(1) + " KiB";

function line(row: ReportRow, i: number) {
  const { path, section, device, samples, status, scores, agent, metrics, issues } = row;
  const runs = samples.map(
    ({ raw, scores, agent, metrics, warnings }, j) => `<li>
    <a href="${escape(raw)}">Run ${j + 1}</a> · ${categories.map((key) => scores[key]).join(" / ")} · ${agent.passed}/${agent.total} · LCP ${ms(metrics.lcp)} · TBT ${ms(metrics.tbt)}
    · CLS ${metrics.cls.toFixed(3)} · Speed Index ${ms(metrics.speedIndex)} · Script evaluation ${ms(metrics.evaluation)}
    · ${metrics.longTasks} long tasks · Estimated unused JS ${kb(metrics.unusedJs)} and CSS ${kb(metrics.unusedCss)}
    ${warnings.map((warning) => `<p>${escape(warning)}</p>`).join("")}</li>`,
  );
  const details = issues?.map(({ title, example }) => `<li><strong>${escape(title)}</strong> <code>${escape(example)}</code></li>`);
  const cells = scores
    ? [
        ...categories.map((key) => `<td class="${scores[key] < budgets[key] ? "fail" : scores[key] < 100 ? "review" : ""}">${scores[key]}</td>`),
        `<td class="${agent.passed < agent.total ? "fail" : ""}">${agent.passed}/${agent.total}</td>`,
        ...[ms(metrics.fcp), ms(metrics.lcp), ms(metrics.tbt), metrics.cls.toFixed(3), kb(metrics.js), kb(metrics.css), kb(metrics.bytes), metrics.requests].map(
          (value) => `<td>${value}</td>`,
        ),
      ].join("")
    : `<td colspan="${labels.length}">${samples.length} complete</td>`;
  return `<tbody data-status="${status}" data-device="${device}" data-issues="${escape(issues?.map(({ id }) => id).join(" ") ?? "")}" data-path="${escape(path + " " + section)}">
    <tr><th scope="row"><button aria-expanded="false" aria-controls="d${i}">${escape(path)}</button><small>${escape(section)} · <span class="${status}">${status}</span></small></th>
    <td>${device}</td>${cells}</tr>
    <tr id="d${i}" hidden><td colspan="${columnCount}"><div>${row.error ? `<p class="fail">${escape(row.error)}</p>` : ""}
    ${row.reusedFrom ? `<p>All requested files were unchanged since build ${escape(row.reusedFrom.slice(0, 12))}.</p>` : ""}
    <ul>${details?.join("") ?? ""}</ul><ol>${runs.join("")}</ol></div></td></tr></tbody>`;
}

export function render(report: Report) {
  const { config, rows, findings, excluded, available, updated } = report;
  const done = rows.filter((row) => row.scores);
  const failed = rows.filter((row) => row.status === "fail" || row.status === "error");
  const patterns = findings.map(
    ({ id, title, paths, sections, checks }) =>
      `<li><button class="rule" data-filter="${escape(id)}">${escape(title)}</button> · ${paths.length} URL${paths.length === 1 ? "" : "s"} · ${checks} checks <small>${escape(sections.join(", "))}</small></li>`,
  );
  const count = (label: string, n: string | number) => `<div><dt>${label}</dt><dd>${n}</dd></div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Site audit · @0xjimmy/preact</title><style>
  :root{color-scheme:light dark;--line:light-dark(#ddd,#343434);--muted:light-dark(#555,#b4b4b4);--bg:light-dark(#fff,#111);--wash:light-dark(#f6f6f6,#1c1c1c)}
  *{box-sizing:border-box}body{background:var(--bg);margin:0 auto;max-width:116rem;padding:clamp(1rem,3vw,3rem);font:14px/1.5 system-ui;font-variant-numeric:tabular-nums}
  header{display:flex;justify-content:space-between;gap:1rem;align-items:center;flex-wrap:wrap}h1,dd{margin:0;font-size:clamp(24px,3vw,32px);font-weight:600;letter-spacing:-.04em}
  a{color:inherit;text-underline-offset:3px}small,dt,p{color:var(--muted)}small{display:block;font-weight:400}dl{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;border-block:1px solid var(--line);padding-block:1.2rem;margin-block:1.5rem}
  details{max-width:70rem;margin-block:.65rem}.rule{text-decoration:underline;text-underline-offset:3px}summary,button,select{cursor:pointer}summary{font-weight:600}form{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:1.4rem 0 .8rem}
  input,select{min-height:38px;min-width:0;max-width:100%;border:1px solid var(--line);border-radius:7px;background:var(--bg);padding:.4rem .65rem;color:inherit;font:inherit}
  input{flex:1 1 16rem}output{margin-inline-start:auto;color:var(--muted)}
  section{overflow:auto;max-height:73vh;border:1px solid var(--line);border-radius:9px}table{width:100%;border-spacing:0;white-space:nowrap;text-align:right;font-size:13px}
  th,td{padding:.8rem .7rem;border-bottom:1px solid var(--line)}th{font-weight:500}thead{position:sticky;inset-block-start:0;background:var(--wash);z-index:2}
  th:first-child{text-align:left;position:sticky;left:0;background:var(--bg);border-right:1px solid var(--line)}thead th:first-child{background:var(--wash)}
  tbody:focus-within th,tbody:hover th,tbody:hover{background:var(--wash)}button{padding:0;border:0;color:inherit;background:none;font:inherit;text-align:left;min-height:26px;white-space:normal;overflow-wrap:anywhere}
  thead button{white-space:nowrap}th[aria-sort=ascending] button:after{content:" ↑"}th[aria-sort=descending] button:after{content:" ↓"}
  tbody th button{max-width:min(34vw,23rem);min-width:9rem}tbody button:before{content:"+ ";color:var(--muted)}tbody button[aria-expanded=true]:before{content:"− "}
  td[colspan]{text-align:left;white-space:normal}td div{position:sticky;left:0;width:min(80vw,75rem);overflow-wrap:anywhere}li{margin-block:.45rem}ol,ul{padding-left:1.4rem}
  .fail,.error{color:light-dark(#af1322,#ff858b);font-weight:600}.review{color:light-dark(#8a4900,#ffbf6d);font-weight:600}.pass{color:light-dark(#166233,#64dda2)}
  @media(max-width:680px){dl{grid-template-columns:1fr 1fr}input{flex-basis:100%}select{flex:auto}th,td{padding:.55rem}body{font-size:13px}}
  </style></head><body><main>
  <header><div><small>@0xjimmy/preact · Production preview</small><h1>Site audit</h1></div><a href="report.json">Open JSON</a></header>
  <p>Lighthouse ${escape(config.lighthouse)} · ${escape(config.browser)} · ${config.runs} run${config.runs === 1 ? "" : "s"} per profile · ${config.concurrency === 1 ? "Serial" : config.concurrency + " parallel browsers · Shared CPU can affect timings"} · ${escape(updated.slice(0, 16).replace("T", " "))} UTC</p>
  ${rows.some((r) => r.reusedFrom) ? `<p>Reused ${rows.filter((r) => r.reusedFrom).length} checks with identical static responses. All other checks run again.</p>` : ""}
  <dl>${count("Page URLs", config.paths.length + " / " + available)}${count("Completed checks", done.length + " / " + rows.length)}${count("Perfect on every run", rows.filter((r) => r.status === "pass").length)}${count("Below budget or failed", failed.length)}</dl>
  ${patterns.length ? `<details><summary>Findings by rule and entry (${patterns.length})</summary><ul>${patterns.join("")}</ul></details>` : ""}
  <details><summary>Scoring and coverage</summary>
  <p>Each row is one URL and device. Performance and metrics use the median. The other scores use the lowest result. The budget is ${budgets.performance} for performance, 100 for the other numeric scores and all applicable Agentic Browsing checks. Review includes any sub-100 run.</p>
  <p>Open a URL row for findings, all runs and the compressed Lighthouse JSON. Run scores follow the column order. Transfer sizes include frames. Lighthouse estimates unused code during initial navigation. Other interactions may use that code. Entry names come from the build manifest.</p>
  <p>Build <code>${escape(config.build.slice(0, 12))}</code>. These routes do not return full pages.</p>
  <ul>${Object.entries(excluded)
    .map(([name, reason]) => `<li><code>${escape(name)}</code> · ${escape(reason)}</li>`)
    .join("")}</ul></details>
  <form onsubmit="return false"><input type="search" aria-label="Search by URL or entry" placeholder="Search by URL or entry">
  <select aria-label="Device"><option value="">All devices</option><option value="mobile">Mobile</option><option value="desktop">Desktop</option></select>
  <select aria-label="Status"><option value="">All results</option><option value="issues">Any finding</option><option value="fail">Below budget or error</option><option value="pending">Pending</option><option value="pass">Perfect</option></select>
  <select aria-label="Audit rule"><option value="">All audit rules</option>${findings.map(({ id, paths }) => `<option value="${escape(id)}">${escape(id)} · ${paths.length} URL${paths.length === 1 ? "" : "s"}</option>`).join("")}</select>
  <output>${rows.length} rows</output></form>
  <section aria-label="Measurements by page" tabindex="0"><table><thead><tr>${["Page and entry", "Device", ...labels].map((name) => `<th scope="col"><button>${name}</button></th>`).join("")}</tr></thead>
  ${rows.map(line).join("")}</table></section></main>
  <script>
  const table=document.querySelector("table"),form=document.querySelector("form"),[query,device,status,rule,output]=form.elements;
  const rows=Array.from(table.tBodies);
  form.oninput=()=>{
    let count=0;
    for(const row of rows){
      const d=row.dataset,s=status.value;
      row.hidden=!d.path.toLowerCase().includes(query.value.trim().toLowerCase())||(device.value&&device.value!==d.device)
        ||(s==="issues"?d.status==="pass"||d.status==="pending":s==="fail"?!["fail","error"].includes(d.status):s&&d.status!==s)
        ||(rule.value&&!d.issues.split(" ").includes(rule.value));
      if(!row.hidden)count++;
    }
    output.value=count+" rows";
  };
  for (const button of document.querySelectorAll(".rule")) button.onclick=()=>{
    form.reset();rule.value=button.dataset.filter;form.oninput();rule.focus();
  };
  table.onclick=(event)=>{
    const button=event.target.closest("button");if(!button)return;
    const id=button.getAttribute("aria-controls");
    if(id){const detail=document.getElementById(id);detail.hidden=!detail.hidden;button.setAttribute("aria-expanded",String(!detail.hidden));return}
    const th=button.parentElement,i=th.cellIndex,ascending=th.getAttribute("aria-sort")!=="ascending";
    table.querySelector("[aria-sort]")?.removeAttribute("aria-sort");th.setAttribute("aria-sort",ascending?"ascending":"descending");
    const key=row=>i===0?row.dataset.path:i===1?row.dataset.device:row.rows[0].cells[i]?.textContent;
    const value=x=>i===6?x.split("/").reduce((a,b)=>a/b):parseFloat(x);
    const sorted=rows.map(row=>[row,key(row)]).sort(([,a],[,b])=>!a||!b?Number(!a)-Number(!b):(i<2?a.localeCompare(b):value(a)-value(b))*(ascending?1:-1));
    table.append(...sorted.map(([row])=>row));
  };
  </script></body></html>`;
}
