
const opts = [
  ["rbac", "role-based permissions (agent ≠ superadmin)", 25, "can't create admins or change payouts with an agent's role"],
  ["sep", "separate admin credentials + security-key MFA", 15, "phished personal password doesn't open the admin"],
  ["step", "re-auth for dangerous actions", 15, "export / role changes prompt for MFA again"],
  ["net", "admin only reachable via VPN / IP allowlist", 15, "stolen cookie useless from attacker's network"],
  ["sub", "admin on its own subdomain", 10, "public-site XSS can't read admin cookies"],
  ["csp", "strict CSP + escaped templates in admin", 10, "injected ticket script doesn't run"],
  ["audit", "audit log + alerts on privileged actions", 10, "takeover detected within minutes"]];
$("#ad-opts").innerHTML = opts.map(o => `<label><input type="checkbox" id="ad-${o[0]}"> ${o[1]}</label>`).join("");
function ad() {
  let risk = 100; const on = [], off = [];
  opts.forEach(o => { if ($("#ad-" + o[0]).checked) { risk -= o[2]; on.push(o[3]); } else off.push(o[1]); });
  $("#ad-bar").style.width = risk + "%"; $("#ad-bar").style.background = risk > 60 ? "var(--red)" : risk > 25 ? "var(--yellow)" : "var(--fg)";
  const level = risk > 60 ? '<span class="r">full compromise: data export, new superadmin, payouts redirected</span>' : risk > 25 ? '<span class="y">partial: attacker limited to the agent\'s permissions, some actions blocked</span>' : '<span class="g">contained: little can be done with the stolen session, and you\'ll know about it</span>';
  $("#ad-out").innerHTML = `${level}\n\n` + on.map(s => '<span class="g">+ ' + s + "</span>").join("\n");
}
$$("#ad-opts input").forEach(i => i.addEventListener("change", ad)); ad();

