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
    ["r001-why-rails", "r002-install-ruby", "r003-install-rails", "r004-editor-and-clients", "r005-new-project", "r006-first-run", "r007-root-folder", "r008-config-folder", "r009-app-folder", "r010-other-files", "r011-api-only-mode", "r012-request-lifecycle", "r013-project-tour", "r014-boot-conventions", "r015-irb-and-scripts", "r016-numbers", "r017-strings", "r018-symbols-nil", "r019-arrays", "r020-hashes", "r021-conditionals", "r022-case-when", "r023-loops", "r024-map-select", "r025-methods", "r026-blocks", "r027-classes-objects", "r028-inheritance", "r029-modules", "r030-open-classes", "r031-modern-ruby", "r032-commands-daily", "r033-commands-more", "r034-static-endpoint", "r035-routes-basics", "r036-curl", "r037-cors", "r038-http-verbs", "r039-params", "r040-render-json", "r041-activerecord", "r042-table-design", "r043-code-first-migration", "r044-changing-schema", "r045-migrate-rollback", "r046-create-table-details", "r047-indexes", "r048-soft-delete-indexes", "r049-migration-rules", "r050-console-data", "r051-crud-new-project", "r052-rest-principles", "r053-generate-controller", "r054-users-index", "r055-users-create", "r056-users-show", "r057-users-update", "r058-users-destroy", "r059-scaffold", "r060-scaffold-test", "r061-resourceful-routing", "r062-member-routes", "r063-reading-routes", "r064-relationship-project", "r065-defining-relationships", "r066-relationship-apis", "r067-has-many-through", "r068-associations-in-practice", "r069-validation-basics", "r070-inclusion-length", "r071-custom-validations", "r072-validation-errors-api", "r073-find-where", "r074-date-queries", "r075-scopes", "r076-ordering", "r077-readonly-select", "r078-joins-includes", "r079-calculations", "r080-pagination", "r081-application-record", "r082-json-shapes", "r083-class-vs-instance", "r084-callbacks-intro", "r085-callbacks-practice", "r086-callbacks-halting", "r087-enums", "r088-aasm-states-events", "r089-aasm-callbacks-guards", "r090-controller-hierarchy", "r091-controller-anatomy", "r092-controller-filters", "r093-auth-chain", "r094-around-after", "r095-layers", "r096-services", "r097-rescue", "r098-raising-errors", "r099-custom-errors", "r100-rescue-from", "r101-rails-errors", "r102-auth-options", "r103-user-model", "r104-jwt-explained", "r105-jwt-service", "r106-sign-up-api", "r107-sign-in-api", "r108-authenticate-requests", "r109-profile-api", "r110-sign-out-api", "r111-jwt-errors", "r112-auth-rate-limit", "r113-email-providers", "r114-actionmailer-basics", "r115-sending-email", "r116-mailer-previews-tests", "r117-redis-install", "r118-configure-cache", "r119-simple-cache-key", "r120-caching-models", "r121-http-caching", "r122-activejob-basics", "r123-queue-backends", "r124-jobs-with-mailer", "r125-job-retries", "r126-activestorage-setup", "r127-upload-image-api", "r128-multipart", "r129-image-variants", "r130-file-validation", "r131-storage-config", "r132-test-basics", "r133-tdd", "r134-fixtures", "r135-model-tests", "r136-integration-tests", "r137-test-helpers", "r138-parallel-tests", "r139-test-checklist", "r140-seed-data", "r141-ransack", "r142-multi-column-search", "r143-elasticsearch", "r144-credentials", "r145-credentials-per-env", "r146-env-vars", "r147-server-prep", "r148-deploy-user", "r149-install-rails-nginx", "r150-deploying-code", "r151-nginx-passenger", "r152-ssl-config", "r153-docker", "r154-kamal", "r155-api-versioning", "r156-api-docs", "r157-throttling", "r158-health-checks", "r159-launch-checklist"],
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
const layersEl = $("#layers");
if (layersEl && typeof LAYERS !== "undefined") {
  layersEl.innerHTML = Object.keys(LAYERS).map(k => `<button class="btn" type="button" data-k="${esc(k)}">${esc(k)}</button>`).join("");
  $$("#layers button").forEach((b, idx) => {
    const showLayer = () => {
      $$("#layers button").forEach(x => x.classList.toggle("on", x === b));
      const [d, s] = LAYERS[b.dataset.k];
      const links = s.map(x => {
        const m = /^(\d\d b?|\d\d)/.exec(x.trim()), key = m && m[0].replace(/\s+/g, "");
        const slug = SEC_SLUGS[key];
        return slug ? `<a href="${slug}.html" style="color:var(--cyan);font-weight:600">${esc(x)}</a>` : `<span class="k">${esc(x)}</span>`;
      }).join(" · ");
      const layerOut = $("#layer-out");
      if (layerOut) layerOut.innerHTML = `<b>${esc(b.dataset.k)}</b> — ${esc(d)}\n<span class="d">${esc(HOME.covered)}</span> ${links}`;
    };
    b.addEventListener("click", showLayer);
    b.addEventListener("mouseenter", showLayer);
    if (idx === 0) showLayer();
  });
}
