
let cbal = 5000;
function clog(s) { $("#c-log").innerHTML += s + "\n"; $("#c-log").scrollTop = 1e9; }
const names = { img: "<img> tag (cross-site sub-request, GET)", link: "link click (top-level navigation, GET)", form: "hidden form auto-submit (top-level navigation, POST)", fetch: "fetch with credentials (cross-site sub-request, POST)" };
$$("[data-atk]").forEach(b => b.onclick = () => {
  const a = b.dataset.atk, get = $("#c-get").checked, token = $("#c-token").checked, lax = $("#c-lax").checked, origin = $("#c-origin").checked;
  const method = (a === "img" || a === "link") ? "GET" : "POST";
  const topLevel = a === "link" || a === "form";
  clog(`<span class="w">▶ ${names[a]}</span>`);
  if (method === "GET" && !get) return clog('  <span class="g">405 Method Not Allowed: /transfer only accepts POST. Blocked.</span>');
  const cookieSent = !lax || (topLevel && method === "GET");
  if (!cookieSent) return clog('  <span class="g">browser omitted the session cookie (SameSite=Lax) → request arrives anonymous → 401. Blocked.</span>');
  clog("  cookie sent: sid=… (Alice is logged in)");
  if (method === "POST" && origin) return clog('  <span class="g">Origin: https://evil.test ≠ bank.test → 403. Blocked.</span>');
  if (method === "POST" && token) return clog('  <span class="g">no valid CSRF token in body or header → 422. Blocked.</span>');
  if (method === "GET" && (token || origin)) clog('  <span class="y">token/origin checks only run on POST-like methods, and this was a GET…</span>');
  cbal -= 1000; $("#c-bal").textContent = "$" + cbal.toLocaleString();
  clog(`  <span class="r">200 OK: transferred $1,000 to mallory. Balance $${cbal.toLocaleString()}</span>`);
});

