// Raw Geek Telemetry Dashboard (t03-typing-progress) — zero prose, pure metrics, SVG series, stack matrix, heatmap & storage IO
(() => {
  const C = window.TypingCore;
  if (!C) return;

  const root = $("#tp-app");
  if (!root) return;

  const kpiHost = $("#tp-kpis", root);
  const fTopics = $("#tp-filter-topic", root);
  const fTiers = $("#tp-filter-tier", root);
  const chartSvg = $("#tp-chart", root);
  const chartCap = $("#tp-chart-cap", root);
  const topicBody = $("#tp-topic-tbody", root);
  const heatKb = $("#tp-heat-kb", root);
  const heatSummary = $("#tp-heat-summary", root);
  const histBody = $("#tp-hist-tbody", root);
  const histEmpty = $("#tp-hist-empty", root);
  const histWrap = $("#tp-hist-wrap", root);

  const btnExport = $("#tp-export", root);
  const btnImport = $("#tp-import", root);
  const fileImport = $("#tp-import-file", root);
  const btnClear = $("#tp-clear", root);
  const statusMsg = $("#tp-status-msg", root);

  let selTopic = "all";
  let selTier = "all";

  C.renderKeyboard(heatKb, { compact: true });

  function avgOf(arr, fn) {
    if (!arr.length) return 0;
    return arr.reduce((s, x) => s + fn(x), 0) / arr.length;
  }

  const STACK_KEYS = ["js", "python", "csharp", "go", "rust", "rails", "git", "bash", "linux"];

  function renderFilters() {
    const tOpts = [["all", "stack:*"], ...STACK_KEYS.map(k => [k, C.TOPICS[k] ? C.TOPICS[k].en : k])];
    fTopics.innerHTML = tOpts.map(([k, lbl]) =>
      `<button type="button" class="ty-chip${selTopic === k ? " on" : ""}" data-ft="${k}">${esc(lbl)}</button>`
    ).join("");

    const tierOpts = [["all", "tier:*"], ...Object.keys(C.TIERS).map(k => [k, TH ? C.TIERS[k].th : C.TIERS[k].en])];
    fTiers.innerHTML = tierOpts.map(([k, lbl]) =>
      `<button type="button" class="ty-chip${selTier === k ? " on" : ""}" data-fr="${k}">${esc(lbl)}</button>`
    ).join("");

    $$("[data-ft]", fTopics).forEach(b => b.onclick = () => {
      selTopic = b.dataset.ft;
      if (window.trackEvent) window.trackEvent("typing_telemetry_filter", { filter_type: "stack", value: selTopic });
      renderAll();
    });
    $$("[data-fr]", fTiers).forEach(b => b.onclick = () => {
      selTier = b.dataset.fr;
      if (window.trackEvent) window.trackEvent("typing_telemetry_filter", { filter_type: "tier", value: selTier });
      renderAll();
    });
  }

  function renderKpis(allRounds, filtered) {
    const drills = C.Telemetry.getDrills();
    const drillsDone = Object.values(drills).filter(x => x && x.done).length;
    const totalChars = allRounds.reduce((s, r) => s + (r.chars || 0), 0);

    if (!filtered.length) {
      kpiHost.innerHTML = `
        <div class="ty-kpi up"><div class="lbl">DELTA_WPM</div><div class="big">—</div><div class="delta">n=0</div></div>
        <div class="ty-kpi purple"><div class="lbl">PEAK_WPM</div><div class="big">—</div><div class="delta">n=0</div></div>
        <div class="ty-kpi"><div class="lbl">DELTA_ACC</div><div class="big">—</div><div class="delta">n=0</div></div>
        <div class="ty-kpi yellow"><div class="lbl">VOLUME</div><div class="big">${allRounds.length}</div><div class="delta">chars:${totalChars} · drills:${drillsDone}/5</div></div>`;
      return;
    }

    const winN = Math.min(3, Math.max(1, Math.floor(filtered.length / 2) || 1));
    const baseSlice = filtered.slice(0, winN);
    const recentSlice = filtered.slice(-winN);

    const baseWpm = Math.round(avgOf(baseSlice, r => r.wpm));
    const recWpm = Math.round(avgOf(recentSlice, r => r.wpm));
    const deltaWpm = recWpm - baseWpm;
    const deltaPct = baseWpm > 0 ? Math.round((deltaWpm / baseWpm) * 100) : 0;

    const baseAcc = avgOf(baseSlice, r => r.acc);
    const recAcc = avgOf(recentSlice, r => r.acc);
    const deltaAcc = +(recAcc - baseAcc).toFixed(1);

    const bestRound = filtered.reduce((best, r) => (!best || r.wpm > best.wpm ? r : best), null);
    const bestBench = C.classifyWpm(bestRound.wpm, bestRound.tier);

    const gainSign = deltaWpm >= 0 ? "+" : "";
    const gainCls = filtered.length < 2 ? "" : (deltaWpm >= 0 ? "pos" : "neg");
    const gainText = filtered.length < 2 ? `${recWpm} wpm` : `${gainSign}${deltaWpm} (${gainSign}${deltaPct}%)`;
    const gainSub = filtered.length < 2 ? `n=1 (base:${baseWpm})` : `base[0..${winN - 1}]:${baseWpm} -> last[${winN}]:${recWpm}`;

    const accSign = deltaAcc >= 0 ? "+" : "";
    const accCls = filtered.length < 2 ? "" : (deltaAcc >= 0 ? "pos" : "neg");

    kpiHost.innerHTML = `
      <div class="ty-kpi up">
        <div class="lbl">DELTA_WPM</div>
        <div class="big">${esc(gainText)}</div>
        <div class="delta ${gainCls}">${esc(gainSub)}</div>
      </div>
      <div class="ty-kpi purple">
        <div class="lbl">PEAK_WPM</div>
        <div class="big">${bestRound.wpm} wpm</div>
        <div class="delta">${esc(bestBench.label)}</div>
      </div>
      <div class="ty-kpi">
        <div class="lbl">DELTA_ACC</div>
        <div class="big">${recAcc.toFixed(1)}%</div>
        <div class="delta ${accCls}">${filtered.length < 2 ? "n=1" : `${accSign}${deltaAcc}% (${baseAcc.toFixed(1)}% -> ${recAcc.toFixed(1)}%)`}</div>
      </div>
      <div class="ty-kpi yellow">
        <div class="lbl">VOLUME</div>
        <div class="big">${allRounds.length}</div>
        <div class="delta">chars:${totalChars.toLocaleString()} · drills:${drillsDone}/5</div>
      </div>`;
  }

  function renderChart(filtered) {
    if (!filtered.length) {
      chartSvg.innerHTML = `<text x="360" y="105" fill="#6e7681" font-size="12" text-anchor="middle">[NO_SERIES_DATA]</text>`;
      chartCap.textContent = "series: cyan=net_wpm · green=sma(3) · band=dev_avg";
      return;
    }

    const W = 760, H = 200, padL = 40, padR = 16, padT = 16, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const isKwOnly = selTier === "keywords";
    const avgLow = isKwOnly ? 50 : 35;
    const avgHigh = isKwOnly ? 65 : 50;

    const maxWpm = Math.max(avgHigh + 15, ...filtered.map(r => r.wpm), 70);
    const xOf = i => filtered.length === 1 ? padL + plotW / 2 : padL + (i / (filtered.length - 1)) * plotW;
    const yOf = v => padT + plotH - (Math.max(0, Math.min(v, maxWpm)) / maxWpm) * plotH;

    const ticks = [0, 25, 50, 75, 100].filter(t => t <= maxWpm + 5);
    const gridHtml = ticks.map(t => {
      const y = yOf(t).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#1c2533" stroke-width="1"></line>
              <text x="${padL - 7}" y="${+y + 4}" fill="#6e7681" font-size="10.5" text-anchor="end">${t}</text>`;
    }).join("");

    const bandY1 = yOf(avgHigh).toFixed(1);
    const bandY2 = yOf(avgLow).toFixed(1);
    const bandH = Math.max(2, bandY2 - bandY1).toFixed(1);
    const bandHtml = `<rect x="${padL}" y="${bandY1}" width="${plotW}" height="${bandH}" fill="rgba(86, 211, 100, 0.11)"></rect>
      <line x1="${padL}" y1="${bandY1}" x2="${W - padR}" y2="${bandY1}" stroke="rgba(86, 211, 100, 0.4)" stroke-dasharray="3,3"></line>
      <line x1="${padL}" y1="${bandY2}" x2="${W - padR}" y2="${bandY2}" stroke="rgba(86, 211, 100, 0.4)" stroke-dasharray="3,3"></line>`;

    const pts = filtered.map((r, i) => `${xOf(i).toFixed(1)},${yOf(r.wpm).toFixed(1)}`).join(" ");
    const rollPts = filtered.map((r, i) => {
      const sl = filtered.slice(Math.max(0, i - 2), i + 1);
      const avg = avgOf(sl, x => x.wpm);
      return `${xOf(i).toFixed(1)},${yOf(avg).toFixed(1)}`;
    }).join(" ");

    const dotsHtml = filtered.map((r, i) => {
      const cx = xOf(i).toFixed(1), cy = yOf(r.wpm).toFixed(1);
      return `<rect x="${(+cx - 3.5).toFixed(1)}" y="${(+cy - 3.5).toFixed(1)}" width="7" height="7" fill="#22d3ee" stroke="#0a0e13" stroke-width="1.2" style="cursor:pointer" data-ridx="${i}"></rect>`;
    }).join("");

    chartSvg.innerHTML = `
      ${gridHtml}
      ${bandHtml}
      ${filtered.length > 1 ? `<polyline fill="none" stroke="rgba(34, 211, 238, 0.5)" stroke-width="1.8" points="${pts}"></polyline>` : ""}
      ${filtered.length > 2 ? `<polyline fill="none" stroke="#56d364" stroke-width="2.2" points="${rollPts}"></polyline>` : ""}
      ${dotsHtml}
      <text x="${padL}" y="${H - 5}" fill="#6e7681" font-size="10.5">#1</text>
      <text x="${W - padR}" y="${H - 5}" fill="#6e7681" font-size="10.5" text-anchor="end">#${filtered.length}</text>`;

    chartCap.textContent = `series: cyan=net_wpm · green=sma(3) · band=dev_avg[${avgLow}..${avgHigh}]`;

    $$("[data-ridx]", chartSvg).forEach(dot => {
      const showInfo = () => {
        const idx = +dot.dataset.ridx;
        const r = filtered[idx];
        chartCap.innerHTML = `<b>#${idx + 1}</b> [${esc(C.fmtDate(r.ts))}] stack=<code>${esc(r.topic)}</code> tier=${esc(r.tier)} wpm=<b style="color:#56d364">${r.wpm}</b> raw=${r.rawWpm} acc=${r.acc}% streak=${r.maxCombo}x t=${r.sec}s`;
      };
      dot.addEventListener("mouseenter", showInfo);
      dot.addEventListener("click", showInfo);
    });
  }

  function renderTopicBreakdown(allRounds) {
    const stacks = ["all", ...STACK_KEYS];
    topicBody.innerHTML = stacks.map(sk => {
      const list = allRounds.filter(r => r.topic === sk);
      const disp = sk === "all" ? "all" : (C.TOPICS[sk] ? C.TOPICS[sk].en : sk);
      if (!list.length) {
        return `<tr><td><code>${esc(disp)}</code></td><td>0</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>`;
      }
      const first = list[0].wpm;
      const latest = list[list.length - 1].wpm;
      const diff = latest - first;
      const diffStr = list.length > 1 ? ` (${diff >= 0 ? "+" : ""}${diff})` : "";
      const best = Math.max(...list.map(r => r.wpm));
      const avgAcc = avgOf(list, r => r.acc).toFixed(1) + "%";
      const bench = C.classifyWpm(latest, list[list.length - 1].tier);
      return `<tr>
        <td><code>${esc(disp)}</code></td>
        <td>${list.length}</td>
        <td>${first} -&gt; <b>${latest}</b><span style="color:${diff >= 0 ? "#56d364" : "#ff7b72"};font-weight:700">${esc(diffStr)}</span></td>
        <td><b style="color:#56d364">${best}</b></td>
        <td>${avgAcc}</td>
        <td>${esc(bench.label)}</td>
      </tr>`;
    }).join("");
  }

  function renderAll() {
    renderFilters();
    const allRounds = C.Telemetry.getRounds();
    const filtered = allRounds.filter(r =>
      (selTopic === "all" || r.topic === selTopic) &&
      (selTier === "all" || r.tier === selTier)
    );
    renderKpis(allRounds, filtered);
    renderChart(filtered);
    renderTopicBreakdown(allRounds);
    C.updateHeatmap(heatKb, heatSummary);
    C.renderHistoryRows(filtered, histBody, histWrap, histEmpty);
  }

  C.bindDataControls({
    exportBtn: btnExport,
    importBtn: btnImport,
    fileInput: fileImport,
    clearBtn: btnClear,
    statusEl: statusMsg,
    onChanged: renderAll
  });

  renderAll();
})();
