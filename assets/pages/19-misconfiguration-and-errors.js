
const items = [
  ["RAILS_ENV=production (not development) on public servers", 18],
  ["generic error pages (consider_all_requests_local = false)", 12],
  ["Sidekiq / jobs / feature-flag dashboards behind admin auth", 16],
  ["no default credentials on DB, Redis, admin tools", 16],
  ["web server denies /.git, .env, backups", 12],
  ["S3 bucket private; uploads via signed URLs", 10],
  ["config.hosts set; CORS limited to known origins", 8],
  ["log_level :info; filter_parameters reviewed", 8]];
$("#mc-list").innerHTML = items.map((it, i) => `<label><input type="checkbox" id="mc${i}"> ${it[0]}</label>`).join("");
function mc() { let e = 100; items.forEach((it, i) => { if ($("#mc" + i).checked) e -= it[1]; }); $("#mc-bar").style.width = e + "%"; $("#mc-bar").style.background = e > 50 ? "var(--red)" : e > 20 ? "var(--yellow)" : "var(--fg)"; $("#mc-n").textContent = e === 0 ? "hardened" : e + "% exposed"; }
$$("#mc-list input").forEach(i => i.addEventListener("change", mc)); mc();
$$("[data-fo]").forEach(b => b.onclick = () => {
  const who = b.dataset.fo, down = $("#fo-down").checked, open = $("input[name=fo-mode]:checked").value === "open";
  const should = who === "admin";
  let out = `PermissionService.allowed?(${who}, :delete)…\n`;
  if (!down) out += `→ ${should ? "true" : "false"}\n` + (should ? '<span class="g">200: customer deleted (authorized)</span>' : '<span class="g">403 Forbidden</span>');
  else { out += '<span class="y">→ Timeout after 5s</span>\n'; out += open ? (should ? '<span class="y">rescue → allow: deleted (correct by luck)</span>' : '<span class="r">rescue → allow: an intern just deleted a customer. The outage became a security hole.</span>') : (should ? '<span class="y">rescue → deny: 403, admin retries later (safe, slightly annoying)</span>' : '<span class="g">rescue → deny: 403 Forbidden</span>'); }
  $("#fo-out").innerHTML = out;
});

