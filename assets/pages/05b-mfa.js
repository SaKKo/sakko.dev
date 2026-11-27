// ---------- 05b mfa widgets ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function b32encode(bytes) { let bits = "", out = ""; bytes.forEach(b => bits += b.toString(2).padStart(8, "0")); for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)]; return out; }
function b32decode(s) { let bits = ""; for (const c of s.replace(/[\s=]/g, "").toUpperCase()) { const v = B32.indexOf(c); if (v >= 0) bits += v.toString(2).padStart(5, "0"); } const out = []; for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return new Uint8Array(out); }
async function hotp(keyBytes, counter) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const msg = new ArrayBuffer(8), dv = new DataView(msg);
  dv.setUint32(0, Math.floor(counter / 4294967296)); dv.setUint32(4, counter >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg)), o = h[h.length - 1] & 15;
  const bin = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(bin % 1000000).padStart(6, "0");
}
$$(".totp").forEach(w => {
  const d = JSON.parse($(":scope > script", w).textContent);
  if (!(window.crypto && crypto.subtle)) { w.insertAdjacentHTML("afterbegin", `<p class="r">${esc(d.l_nocrypto)}</p>`); return; }
  w.insertAdjacentHTML("afterbegin", `<div class="box"><p class="cap">${esc(d.l_secret)}</p><div class="row"><span class="secret"></span><button class="btn" type="button" data-a="new">${esc(d.l_new)}</button></div><p class="uri"></p></div>
  <div class="grid2" style="margin-top:10px"><div class="box"><p class="cap">${esc(d.l_phone)}</p><div class="big" aria-live="off">------</div><div class="bar"><span></span></div><div class="d" style="font-size:12px"><span class="left"></span> · T = <span class="tstep"></span></div>
  <label style="display:block;margin-top:8px">${esc(d.l_skew)}: <b class="skewv">0s</b><input type="range" min="-120" max="120" step="5" value="0" data-k="skew"></label></div>
  <div class="box"><p class="cap">${esc(d.l_server)}</p><div class="verify"><input type="text" inputmode="numeric" maxlength="6" placeholder="123456" aria-label="code"><button class="btn on" type="button" data-a="verify">${esc(d.l_verify)}</button><button class="btn" type="button" data-a="copy">${esc(d.l_paste)}</button></div>
  <label style="display:block">${esc(d.l_window)} <select data-k="win" style="width:auto"><option value="0">${esc(d.l_w0)}</option><option value="1" selected>${esc(d.l_w1)}</option><option value="2">${esc(d.l_w2)}</option></select></label>
  <label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" data-k="replay" checked> ${esc(d.l_replay)}</label>
  <div class="log" style="margin-top:8px;max-height:180px" aria-live="polite"></div></div></div>`);
  let key, secret, used = new Set(), phoneCode = "";
  const log = $(".log", w), skew = () => +$("[data-k=skew]", w).value;
  function newSecret() {
    const b = crypto.getRandomValues(new Uint8Array(20)); secret = b32encode(b); key = b32decode(secret); used = new Set();
    $(".secret", w).textContent = secret.match(/.{1,4}/g).join(" ");
    $(".uri", w).textContent = `otpauth://totp/${d.issuer}:alice?secret=${secret}&issuer=${d.issuer}`;
    log.textContent = ""; tick();
  }
  async function tick() {
    const now = Date.now() / 1000 + skew(), T = Math.floor(now / 30), left = 30 - Math.floor(now % 30);
    phoneCode = await hotp(key, T);
    $(".big", w).textContent = phoneCode.slice(0, 3) + " " + phoneCode.slice(3);
    $(".tstep", w).textContent = T; $(".left", w).textContent = `${left}s`;
    const bar = $(".bar span", w); bar.style.width = (left / 30 * 100) + "%"; bar.classList.toggle("low", left <= 5);
    $(".skewv", w).textContent = (skew() > 0 ? "+" : "") + skew() + "s";
  }
  async function verify() {
    const input = $(".verify input", w).value.replace(/\D/g, ""), win = +$("[data-k=win]", w).value, T = Math.floor(Date.now() / 1000 / 30);
    const steps = win === 0 ? [0] : win === 1 ? [0, -1] : [0, -1, 1];
    let hit = null;
    for (const k of steps) if (await hotp(key, T + k) === input) { hit = T + k; break; }
    let line;
    if (input.length !== 6) line = `<span class="y">? ${esc(d.l_six)}</span>`;
    else if (hit === null) line = `<span class="r">✗ ${esc(d.l_reject)}</span>`;
    else if ($("[data-k=replay]", w).checked && [...used].some(u => u >= hit)) line = `<span class="r">✗ ${esc(d.l_replayed)} (T=${hit})</span>`;
    else { used.add(hit); line = `<span class="g">✓ ${esc(d.l_ok)} (T=${hit}${hit !== T ? `, ${hit - T}` : ""})</span>`; }
    log.innerHTML += `${esc(input || "—")} → ${line}\n`; log.scrollTop = log.scrollHeight;
  }
  w.addEventListener("click", e => {
    const b = e.target.closest("button[data-a]"); if (!b) return;
    if (b.dataset.a === "new") newSecret();
    if (b.dataset.a === "verify") verify();
    if (b.dataset.a === "copy") { $(".verify input", w).value = phoneCode; verify(); }
  });
  $(".verify input", w).addEventListener("keydown", e => { if (e.key === "Enter") verify(); });
  $("[data-k=skew]", w).addEventListener("input", tick);
  newSecret(); setInterval(tick, 1000);
});

// naive design lab
$$(".naive").forEach(w => {
  const d = JSON.parse($(":scope > script", w).textContent);
  w.insertAdjacentHTML("afterbegin", `<div class="sel-row"><span class="lab">${esc(d.l_design)}</span>${d.presets.map(p => `<button class="btn" type="button" data-p="${p.id}">${esc(p.label)}</button>`).join("")}</div>
    <div class="tg">${d.toggles.map(x => `<label data-t="${x.id}"><input type="checkbox" data-k="${x.id}"> <span>${x.label}</span></label>`).join("")}</div>
    <div class="tablewrap"><table><thead><tr><th>${esc(d.l_attack)}</th><th>${esc(d.l_result)}</th></tr></thead><tbody></tbody></table></div><div class="sum"></div>`);
  let mode = "naive", preset = "naive";
  const on = k => $(`[data-k=${k}]`, w).checked;
  function render() {
    $$("[data-p]", w).forEach(b => b.classList.toggle("on", b.dataset.p === preset));
    const totp = mode === "totp";
    d.toggles.forEach(x => { const l = $(`label[data-t=${x.id}]`, w), i = $("input", l), lock = totp && x.totp; l.classList.toggle("na", lock); i.disabled = lock; if (lock) i.checked = true; $("span", l).innerHTML = totp && x.totp ? x.totp : x.label; });
    const s = Object.fromEntries(d.toggles.map(x => [x.id, on(x.id)]));
    let blocked = 0;
    const rows = d.attacks.map(a => {
      let r;
      for (const rule of a.rules) { if (rule.if.every(k => k.startsWith("!") ? !s[k.slice(1)] : (k === "totp" ? totp : s[k]))) { r = rule; break; } }
      if (r.v === "ok") blocked++;
      return `<tr><td>${a.label}</td><td><span class="${r.v}">${r.v === "ok" ? "✓" : r.v === "no" ? "✗" : "~"} ${r.t}</span></td></tr>`;
    });
    $("tbody", w).innerHTML = rows.join("");
    $(".sum", w).innerHTML = `${esc(d.l_blocked)}: <b>${blocked}/${d.attacks.length}</b>${totp ? " · " + d.l_totpnote : ""}`;
  }
  w.addEventListener("click", e => {
    const b = e.target.closest("button[data-p]"); if (!b) return;
    preset = b.dataset.p; mode = preset.startsWith("totp") ? "totp" : "naive";
    const p = d.presets.find(x => x.id === b.dataset.p);
    d.toggles.forEach(x => { $(`[data-k=${x.id}]`, w).checked = p.on.includes(x.id); });
    render();
  });
  w.addEventListener("change", render);
  render();
});

// brute-force calculator
$$(".brute").forEach(w => {
  const d = JSON.parse($(":scope > script", w).textContent);
  const sel = (k, opts, def) => `<select data-k="${k}">${opts.map(o => `<option value="${o[0]}"${o[0] == def ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</select>`;
  w.insertAdjacentHTML("afterbegin", `<div class="grid3"><label>${esc(d.l_rate)}${sel("rate", d.rates, 600)}</label><label>${esc(d.l_lock)}${sel("lock", d.locks, 0)}</label><label>${esc(d.l_valid)}${sel("valid", d.valids, 1)}</label><label>${esc(d.l_time)}${sel("time", d.times, 86400)}</label></div>
    <div class="grid2" style="margin-top:12px"><div class="box"><p class="cap">${esc(d.l_guesses)}</p><div class="big g-n"></div></div><div class="box"><p class="cap">${esc(d.l_chance)}</p><div class="big g-p"></div><div class="g-x" style="font-size:13px;color:var(--white)"></div></div></div>`);
  const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n));
  function calc() {
    const rate = +$("[data-k=rate]", w).value, lock = +$("[data-k=lock]", w).value, valid = +$("[data-k=valid]", w).value, time = +$("[data-k=time]", w).value;
    let guesses = rate * time / 60;
    if (lock > 0) guesses = Math.min(guesses, lock * Math.max(1, Math.floor(time / 900)));
    if (lock < 0) guesses = Math.min(guesses, -lock);
    const p = 1 - Math.pow(1 - valid / 1e6, guesses);
    $(".g-n", w).textContent = fmt(guesses);
    const el = $(".g-p", w); el.textContent = p >= 0.995 ? "≈100%" : p >= 0.01 ? (p * 100).toFixed(1) + "%" : p >= 1e-6 ? (p * 100).toFixed(4) + "%" : "<0.0001%";
    el.className = "big g-p " + (p > 0.05 ? "bad" : p > 0.001 ? "meh" : "");
    $(".g-x", w).textContent = p > 0 && p < 0.5 ? `≈ 1 ${d.l_in} ${fmt(1 / p)}` : "";
  }
  w.addEventListener("change", calc); calc();
});
