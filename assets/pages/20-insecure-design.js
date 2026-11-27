
const stride = {
  gift: [["Spoofing", "Redeem a card on another user's account by changing account_id", "derive account from session"], ["Tampering", "Change the card value in the request", "look up value server-side"], ["Repudiation", "\"I never redeemed it\"", "audit log with user, IP, time"], ["Information disclosure", "Error says \"card already used by bob@…\"", "generic errors"], ["Denial of service", "Brute-force card codes until valid ones are found", "long random codes + rate limit + lockout"], ["Elevation of privilege", "Redeem the same card twice concurrently", "atomic claim / unique index"]],
  invite: [["Spoofing", "Accept an invite meant for someone else's email", "bind invite to email, verify on accept"], ["Tampering", "Change role=member to role=owner in the accept link", "store role server-side, signed token"], ["Repudiation", "Who invited this external user?", "log inviter and acceptor"], ["Information disclosure", "Invite form reveals whether an email already has an account", "same response either way"], ["Denial of service", "Send thousands of invite emails (spam via your domain)", "per-team rate limit"], ["Elevation of privilege", "A member invites someone as admin", "policy: only admins grant admin"]],
  export: [["Spoofing", "Export link works for anyone who has the URL", "require login + signed, expiring URL"], ["Tampering", "Change ?account_id= to export another tenant", "scope to current tenant"], ["Repudiation", "Who exported all customers last night?", "audit log + alert on large exports"], ["Information disclosure", "CSV includes fields the role shouldn't see; formula injection (=HYPERLINK) in cells", "per-role columns; escape leading = + - @"], ["Denial of service", "Export 5 million rows synchronously", "background job, row limits"], ["Elevation of privilege", "Support role triggers admin-only export endpoint", "function-level authorization"]]};
function st() { const f = $("#st-f").value; $("#st-tbl").innerHTML = "<tr><th>STRIDE</th><th>what could go wrong</th><th>mitigation</th></tr>" + stride[f].map(r => `<tr><td><b>${r[0][0]}</b>${r[0].slice(1)}</td><td>${esc(r[1])}</td><td class="w">${esc(r[2])}</td></tr>`).join(""); }
$("#st-f").addEventListener("change", st); st();
$("#rc-go").onclick = () => {
  const n = Math.min(50, Math.max(2, +$("#rc-n").value || 10)), mode = $("input[name=rc-mode]:checked").value;
  const log = []; let used = false, credits = 0;
  if (mode === "none") {
    const passed = Math.min(n, 2 + Math.floor(Math.random() * Math.max(1, n * 0.6)));
    for (let i = 1; i <= n; i++) { if (i <= passed) { log.push(`req ${String(i).padStart(2)}: SELECT used → false … UPDATE … <span class="r">+$50</span>`); credits += 50; } else log.push(`req ${String(i).padStart(2)}: SELECT used → true → 409`); }
  } else {
    for (let i = 1; i <= n; i++) {
      const how = { lock: "SELECT … FOR UPDATE (waits for lock)", atomic: "UPDATE coupons SET used=true WHERE code=… AND used=false", unique: "INSERT INTO redemptions (coupon_id) …" }[mode];
      if (!used) { used = true; credits += 50; log.push(`req ${String(i).padStart(2)}: ${how} → <span class="g">wins, +$50</span>`); }
      else log.push(`req ${String(i).padStart(2)}: ${how} → ${mode === "atomic" ? "0 rows updated" : mode === "unique" ? "UniqueViolation" : "sees used=true"} → 409`);
    }
  }
  log.sort(() => Math.random() - .5);
  $("#rc-out").innerHTML = log.join("\n") + `\n\n<b>total credited: $${credits}</b> ${credits > 50 ? '<span class="r">(coupon worth $50 redeemed ' + credits / 50 + " times)</span>" : '<span class="g">(exactly once)</span>'}`;
};
const catalog = { "LAPTOP-15": 1299, "MOUSE": 25 };
function bz() {
  let b; try { b = JSON.parse($("#bz-in").value); } catch (e) { $("#bz-out").innerHTML = '<span class="y">invalid JSON</span>'; return; }
  const usePrice = $("#bz-price").checked, checkQty = $("#bz-qty").checked; let total = 0; const lines = [], errs = [];
  (b.items || []).forEach(it => {
    const real = catalog[it.sku]; if (real === undefined) { errs.push(`unknown sku ${esc(it.sku)}`); return; }
    if (checkQty && !(Number.isInteger(it.qty) && it.qty >= 1 && it.qty <= 10)) { errs.push(`${esc(it.sku)}: qty must be 1–10`); return; }
    const price = usePrice ? real : Number(it.price), line = price * it.qty; total += line;
    lines.push(`${esc(it.sku).padEnd(10)} ${String(it.qty).padStart(3)} × $${price.toFixed(2)} = ${line < 0 ? '<span class="r">' : price < real ? '<span class="r">' : ""}$${line.toFixed(2)}${line < 0 || price < real ? "</span>" : ""}`);
  });
  $("#bz-out").innerHTML = (errs.length ? errs.map(e => '<span class="g">422 ' + e + "</span>").join("\n") + "\n\n" : "") + lines.join("\n") + `\n\ntotal charged: ${total < 1299 && lines.length ? '<span class="r">$' + total.toFixed(2) + "</span>" : "$" + total.toFixed(2)}` + (total < 0 ? '\n<span class="r">negative total: the store pays the attacker</span>' : "");
}
$("#bz-in").addEventListener("input", bz); ["#bz-price", "#bz-qty"].forEach(s => $(s).addEventListener("change", bz)); bz();

