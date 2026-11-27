
// hijack sim
function hjLog(id, s) { const el = $(id); el.innerHTML += s + "\n"; el.scrollTop = el.scrollHeight; }
$("#h-go").onclick = () => {
  const https = $("#h-https").checked, secure = $("#h-secure").checked, hsts = $("#h-hsts").checked;
  const ck = "sid=8c1f7e2a9b";
  if (hsts && https) {
    hjLog("#h-victim", "browser remembers HSTS → rewrites to https:// before sending");
    hjLog("#h-attacker", '<span class="g">[TLS] 0x17 0x03 … encrypted bytes, nothing readable</span>');
  } else {
    hjLog("#h-victim", "GET http://bank.test/  (plain HTTP, first hop)");
    if (!secure) hjLog("#h-attacker", `<span class="r">GET / HTTP/1.1\nHost: bank.test\nCookie: ${ck}   ← STOLEN</span>`);
    else hjLog("#h-attacker", "GET / HTTP/1.1\nHost: bank.test\n<span class='g'>(no cookie: Secure flag keeps it off plain HTTP)</span>");
    if (https) { hjLog("#h-victim", "301 → https://bank.test/"); hjLog("#h-attacker", '<span class="g">[TLS] encrypted from here on</span>'); }
    else { hjLog("#h-victim", "200 OK (whole session stays on HTTP)"); hjLog("#h-attacker", '<span class="r">every later request + response readable, including Set-Cookie</span>'); }
    if (https && !hsts) hjLog("#h-attacker", '<span class="y">note: the first HTTP hop could be intercepted and the redirect stripped (SSL stripping). HSTS closes this.</span>');
  }
  hjLog("#h-victim", "—"); hjLog("#h-attacker", "—");
};
$("#h-clear").onclick = () => { $("#h-victim").innerHTML = ""; $("#h-attacker").innerHTML = ""; };

// cookie views
const payload = JSON.stringify({ user_id: 42, role: "member", cart: [17, 23] });
const b64 = btoa(payload).replace(/=+$/, "");
$("#ck-signed").innerHTML = `Set-Cookie: session=<span class="k">${b64}</span>.<span class="y">hZ3kQ9vB1xM…</span>\n\nbase64-decode the first part:\n<span class="w">${esc(payload)}</span>\n\nsecond part = HMAC-SHA256(payload, SECRET). Edit the payload and the HMAC no longer matches.`;
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n))).map(x => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"[x % 64]).join("");
$("#ck-enc").innerHTML = `Set-Cookie: _app_session=<span class="k">${rnd(64)}</span>--<span class="y">${rnd(16)}</span>--<span class="d">${rnd(22)}</span>\n\n          ciphertext (AES-256-GCM)              IV           auth tag\n\ndecoding gives random-looking bytes. Only the server's key can open it.`;
$("#ck-srv").innerHTML = `Set-Cookie: sid=<span class="k">s%3A${rnd(32)}</span>\n\nserver: redis GET sess:${rnd(8)}…\n→ <span class="w">${esc(payload)}</span>`;

// replay sim
let store_ = "cookie", bal = 100, saved = null, cookieBal = 100;
function rpRender() { $("#rp-bal").textContent = bal; $("#rp-ck").textContent = store_ === "cookie" ? `session=signed({credits:${cookieBal}})` : `session=signed({user_id:42})`; }
function rpLog(s) { $("#rp-log").innerHTML += s + "\n"; $("#rp-log").scrollTop = 1e9; }
$$("[data-store]").forEach(b => b.onclick = () => { store_ = b.dataset.store; $$("[data-store]").forEach(x => x.classList.toggle("on", x === b)); $("#rp-reset").click(); });
$("#rp-save").onclick = () => { saved = cookieBal; rpLog(`saved a copy of the cookie (${store_ === "cookie" ? "credits:" + saved : "user_id:42"})`); };
$("#rp-buy").onclick = () => { if (bal < 40) return rpLog('<span class="y">not enough credits</span>'); bal -= 40; if (store_ === "cookie") cookieBal = bal; rpLog(`bought item → ${bal} credits`); rpRender(); };
$("#rp-restore").onclick = () => {
  if (saved === null) return rpLog("save a copy first");
  if (store_ === "cookie") { cookieBal = saved; bal = saved; rpLog(`<span class="r">restored old cookie → signature valid → balance back to ${bal}!</span>`); }
  else rpLog('<span class="g">restored old cookie → it only says user_id:42 → balance read from DB, still ' + bal + "</span>");
  rpRender();
};
$("#rp-reset").onclick = () => { bal = 100; cookieBal = 100; saved = null; $("#rp-log").innerHTML = ""; rpRender(); };
rpRender();

// expiry sim
let ex;
function exReset() { ex = { now: 0, created: 0, last: 0, alive: true, log: ["09:00 logged in"] }; exRender(); }
const fmt = m => { const t = 9 * 60 + m; return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}${t >= 1440 ? " (+1d)" : ""}`; };
function exCheck() { if (!ex.alive) return; if (ex.now - ex.last > 30) { ex.alive = false; ex.log.push(`${fmt(ex.now)} <span class="y">idle timeout: no activity for ${ex.now - ex.last} min → session deleted</span>`); } else if (ex.now - ex.created > 480) { ex.alive = false; ex.log.push(`${fmt(ex.now)} <span class="y">absolute timeout: session older than 8 h → deleted, must log in again</span>`); } }
function exRender() { $("#ex-out").innerHTML = ex.log.slice(-8).join("\n") + `\n\nstatus: ${ex.alive ? '<span class="g">ACTIVE</span>' : '<span class="r">EXPIRED</span>'} · age ${Math.floor((ex.now - ex.created) / 60)}h${(ex.now - ex.created) % 60}m · idle ${ex.now - ex.last}m`; }
$$("[data-adv]").forEach(b => b.onclick = () => { ex.now += +b.dataset.adv; exCheck(); exRender(); });
$("[data-ping]").onclick = () => { exCheck(); if (ex.alive) { ex.last = ex.now; ex.log.push(`${fmt(ex.now)} request → idle timer reset`); } else ex.log.push(`${fmt(ex.now)} request rejected → login page`); exRender(); };
$("[data-bot]").onclick = () => { let n = 0; while (ex.alive && n < 72) { ex.now += 20; exCheck(); if (ex.alive) { ex.last = ex.now; n++; } } ex.log.push(`<span class="d">(attacker sent ${n} keep-alive pings)</span>`); exRender(); };
$("#ex-reset").onclick = exReset; exReset();

