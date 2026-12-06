// home page: lesson cards, track progress meters, and interactive clickable threat-model layers
const SEC_SLUGS = {
  "01": "01-introduction", "02": "02-sql-injection", "03": "03-unsafe-query-generation",
  "04": "04-xss-and-other-injection", "05": "05-authentication", "05b": "05b-mfa",
  "06": "06-sessions", "07": "07-csrf", "08": "08-user-management",
  "09": "09-mass-assignment-and-authorization", "10": "10-redirection-and-files",
  "11": "11-http-security-headers", "12": "12-transport-cookies-third-party",
  "13": "13-ssrf", "14": "14-deserialization-and-xxe", "15": "15-environmental-security",
  "16": "16-cryptography", "17": "17-dependencies-and-cves", "18": "18-intranet-and-admin",
  "19": "19-misconfiguration-and-errors", "20": "20-insecure-design",
  "21": "21-logging-and-incident-response", "22": "22-additional-resources"
};

["start", "access", "browser", "server", "ops", "survey"].forEach(g => {
  const host = $("#cards-" + g);
  if (!host) return;
  host.innerHTML = CARDS.filter(c => c.grp === g).map(c =>
    `<a class="card${g === "survey" ? " survey" : ""}" data-slug="${c.slug}" href="${c.slug}.html"><span class="n">${g === "survey" ? HOME.q + c.num : HOME.s + c.num}</span><span class="h">${c.title}</span><span class="s">${c.blurb}</span><span class="st">${g === "survey" ? HOME.take : HOME.unread}</span></a>`
  ).join("");
});

$$(".card[data-slug]").forEach(c => {
  if (!c.classList.contains("survey") && store.get("read:" + c.dataset.slug, false)) {
    c.classList.add("read");
    const st = $(".st", c);
    if (st) st.textContent = HOME.read;
  }
});

// Track progress bars on the 3 top-level track cards
(() => {
  const trkCards = $$(".tracks a");
  if (trkCards.length < 3) return;
  const groups = [
    CARDS.filter(c => c.grp !== "survey").map(c => c.slug),
    ["s01-ubuntu-server-setup", "s02-ubuntu-server-folders", "s03-lets-encrypt-ssl", "s04-how-ssl-works"],
    ["r01-rails-api-app", "r02-rails-commands", "r03-migrations", "r04-models", "r05-model-callbacks", "r06-controllers", "r07-controller-callbacks", "r08-where-code-goes", "r09-rest-routes", "r10-testing"],
    ["t01-touch-typing"]
  ];
  const doneLabel = TH ? "อ่านแล้ว" : "read";
  trkCards.forEach((a, idx) => {
    const slugs = groups[idx] || [];
    const done = slugs.filter(s => store.get("read:" + s, false)).length;
    const pct = slugs.length ? Math.round(done / slugs.length * 100) : 0;
    a.insertAdjacentHTML("beforeend", `<span class="trk-prog"><span class="bar-mini"><i style="width:${pct}%"></i></span><span>${done}/${slugs.length} ${doneLabel}</span></span>`);
  });
})();

// Interactive threat-model layers: auto-select first layer and link each topic to its lesson
$("#layers").innerHTML = Object.keys(LAYERS).map(k => `<button class="btn" type="button" data-k="${esc(k)}">${esc(k)}</button>`).join("");
$$("#layers button").forEach((b, idx) => {
  const showLayer = () => {
    $$("#layers button").forEach(x => x.classList.toggle("on", x === b));
    const [d, s] = LAYERS[b.dataset.k];
    const links = s.map(x => {
      const m = /^(\d\d b?|\d\d)/.exec(x.trim()), key = m && m[0].replace(/\s+/g, "");
      const slug = SEC_SLUGS[key];
      return slug ? `<a href="${slug}.html" style="color:var(--cyan);font-weight:600">${esc(x)}</a>` : `<span class="k">${esc(x)}</span>`;
    }).join(" · ");
    $("#layer-out").innerHTML = `<b>${esc(b.dataset.k)}</b> — ${esc(d)}\n<span class="d">${esc(HOME.covered)}</span> ${links}`;
  };
  b.addEventListener("click", showLayer);
  b.addEventListener("mouseenter", showLayer);
  if (idx === 0) showLayer();
});
