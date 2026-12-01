// Interactive Certbot Command Builder & Wildcard Coverage Tester (s03)
(() => {
  const box = $("#le-lab");
  if (!box) return;

  const T = TH ? {
    s1: "ส่วนที่ 1 · 1 โดเมน (HTTP-01)",
    s2: "ส่วนที่ 2 · Wildcard (DNS-01)",
    m_nginx: "Nginx plugin (--nginx)",
    m_webroot: "Webroot (--webroot)",
    m_standalone: "Standalone (ยังไม่มีเว็บเซิร์ฟเวอร์)",
    m_cf: "Cloudflare DNS API (ต่ออายุอัตโนมัติ ✓)",
    m_r53: "AWS Route 53 API (ต่ออายุอัตโนมัติ ✓)",
    m_manual: "ใส่ TXT เอง (--manual · ไม่ต่ออายุอัตโนมัติ)",
    need80: "ต้องเปิดพอร์ต 80 (HTTP-01): Let's Encrypt จะดึงไฟล์จาก http://{h}/.well-known/acme-challenge/…",
    needDnsAuto: "ใช้ DNS-01 ผ่าน API: ไม่ต้องเปิดพอร์ต 80 ออกเน็ต และต่ออายุทุก 60 วันให้อัตโนมัติ",
    needDnsMan: "⚠ โหมด --manual ต่ออายุอัตโนมัติไม่ได้! เมื่อครบกำหนดต้องกลับมาสร้าง TXT record ใหม่ด้วยมือ เหมาะกับทดสอบหรือใช้ชั่วคราว",
    covTitle: "ใบรับรองนี้ครอบคลุมชื่อเหล่านี้:",
    okMatch: "✓ ครอบคลุม — ตรงกับ {m} ในใบรับรอง",
    noApex: "✗ ไม่ครอบคลุม — *.{d} ไม่รวมโดเมนหลัก {d} (ติ๊ก \"รวมโดเมนหลัก\" เพื่อใส่ -d {d})",
    noDeep: "✗ ไม่ครอบคลุม — เครื่องหมาย * แทนได้แค่ 1 ระดับเท่านั้น ({h} ลึกเกินไป ต้องขอใบรับรองแยกสำหรับ *.{sub})",
    noOther: "✗ ไม่ครอบคลุม — ชื่อโฮสต์ไม่ตรงกับ {list}",
    emptyHost: "พิมพ์ชื่อโฮสต์เพื่อทดสอบ…"
  } : {
    s1: "Section 1 · Single Domain (HTTP-01)",
    s2: "Section 2 · Wildcard (DNS-01)",
    m_nginx: "Nginx plugin (--nginx)",
    m_webroot: "Webroot (--webroot)",
    m_standalone: "Standalone (no web server yet)",
    m_cf: "Cloudflare DNS API (auto-renews ✓)",
    m_r53: "AWS Route 53 API (auto-renews ✓)",
    m_manual: "Manual TXT record (--manual · no auto-renew)",
    need80: "Requires TCP port 80 open (HTTP-01): Let's Encrypt fetches http://{h}/.well-known/acme-challenge/…",
    needDnsAuto: "Uses DNS-01 via API: works even on private servers with port 80 closed, and auto-renews unattended.",
    needDnsMan: "⚠ --manual cannot auto-renew without a custom hook script! You would have to re-create TXT records by hand before day 90.",
    covTitle: "Certificate SANs (covered names):",
    okMatch: "✓ Covered — matches {m} on this certificate",
    noApex: "✗ NOT covered — *.{d} does not match bare {d} (keep \"Include bare apex\" checked to pass -d {d})",
    noDeep: "✗ NOT covered — wildcard * only matches ONE subdomain level ({h} has multiple levels; you'd need *.{sub})",
    noOther: "✗ NOT covered — hostname does not match {list}",
    emptyHost: "Enter a hostname to test…"
  };

  let mode = "single"; // "single" | "wildcard"
  const modeBtns = $$("[data-le-mode]", box);
  const methodSel = $("#le-method", box);
  const domIn = $("#le-dom", box);
  const subIn = $("#le-sub", box);
  const subWrap = $("#le-sub-wrap", box);
  const apexWrap = $("#le-apex-wrap", box);
  const apexChk = $("#le-apex", box);
  const emailIn = $("#le-email", box);
  const stgChk = $("#le-staging", box);
  const cmdOut = $("#le-cmd", box);
  const noteOut = $("#le-note", box);
  const testIn = $("#le-test", box);
  const testOut = $("#le-test-out", box);
  const chipsBox = $("#le-chips", box);
  const copyBtn = $("#le-copy", box);

  const METHODS = {
    single: [
      ["nginx", T.m_nginx],
      ["webroot", T.m_webroot],
      ["standalone", T.m_standalone]
    ],
    wildcard: [
      ["cf", T.m_cf],
      ["r53", T.m_r53],
      ["manual", T.m_manual]
    ]
  };

  function cleanDomain(s, fallback) {
    const c = (s || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^\*\./, "");
    return c || fallback;
  }

  function populateMethods() {
    methodSel.innerHTML = METHODS[mode].map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
  }

  function getCertNames() {
    const base = cleanDomain(domIn.value, "example.com");
    if (mode === "single") {
      const single = cleanDomain(subIn.value, "api." + base);
      return [single];
    }
    const names = [];
    if (apexChk.checked) names.push(base);
    names.push("*." + base);
    return names;
  }

  function matchHost(host, sans, base) {
    const h = (host || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[:/].*$/, "");
    if (!h) return { cls: "d", msg: T.emptyHost };
    for (const san of sans) {
      if (!san.startsWith("*.")) {
        if (h === san) return { cls: "g", msg: T.okMatch.replace("{m}", san) };
      } else {
        const suffix = san.slice(2); // example.com
        if (h.endsWith("." + suffix)) {
          const prefix = h.slice(0, h.length - suffix.length - 1);
          if (prefix && !prefix.includes(".")) {
            return { cls: "g", msg: T.okMatch.replace("{m}", san) };
          }
          if (prefix.includes(".")) {
            const parts = h.split(".");
            return { cls: "r", msg: T.noDeep.replace("{h}", h).replace("{sub}", parts.slice(1).join(".")) };
          }
        }
      }
    }
    if (mode === "wildcard" && h === base && !apexChk.checked) {
      return { cls: "r", msg: T.noApex.replace(/\{d\}/g, base) };
    }
    return { cls: "r", msg: T.noOther.replace("{list}", sans.join(", ")) };
  }

  function renderChips(base) {
    const samples = [
      base,
      "api." + base,
      "admin." + base,
      "v1.api." + base,
      "phish-" + base
    ];
    chipsBox.innerHTML = samples.map(s => `<button type="button" class="btn" data-chip="${esc(s)}" style="font-size:12px;padding:2px 8px">${esc(s)}</button>`).join("");
  }

  function update() {
    const base = cleanDomain(domIn.value, "example.com");
    const single = cleanDomain(subIn.value, "api." + base);
    const email = (emailIn.value || "").trim() || ("ops@" + base);
    const stg = stgChk.checked ? " \\\n  --staging" : "";
    const m = methodSel.value;
    const sans = getCertNames();

    subWrap.hidden = mode !== "single";
    apexWrap.hidden = mode !== "wildcard";

    let cmd = "", note = "";
    if (mode === "single") {
      if (m === "nginx") {
        cmd = `sudo certbot --nginx \\\n  -d ${single} \\\n  -m ${email} --agree-tos --no-eff-email${stg}`;
      } else if (m === "webroot") {
        cmd = `sudo certbot certonly --webroot -w /var/www/html \\\n  -d ${single} \\\n  -m ${email} --agree-tos --no-eff-email \\\n  --deploy-hook "systemctl reload nginx"${stg}`;
      } else {
        cmd = `sudo certbot certonly --standalone \\\n  -d ${single} \\\n  -m ${email} --agree-tos --no-eff-email${stg}`;
      }
      note = `<span class="k">${esc(T.need80.replace("{h}", single))}</span>`;
    } else {
      const dFlags = sans.map(n => n.includes("*") ? `-d "${n}"` : `-d ${n}`).join(" ");
      if (m === "cf") {
        cmd = `# 1. Install plugin once: sudo snap install certbot-dns-cloudflare\n` +
              `sudo certbot certonly --dns-cloudflare \\\n  --dns-cloudflare-credentials /etc/letsencrypt/cloudflare.ini \\\n  ${dFlags} \\\n  -m ${email} --agree-tos --no-eff-email \\\n  --deploy-hook "systemctl reload nginx"${stg}`;
        note = `<span class="g">${esc(T.needDnsAuto)}</span>`;
      } else if (m === "r53") {
        cmd = `# 1. Install plugin once: sudo snap install certbot-dns-route53\n` +
              `sudo certbot certonly --dns-route53 \\\n  ${dFlags} \\\n  -m ${email} --agree-tos --no-eff-email \\\n  --deploy-hook "systemctl reload nginx"${stg}`;
        note = `<span class="g">${esc(T.needDnsAuto)}</span>`;
      } else {
        cmd = `sudo certbot certonly --manual --preferred-challenges dns \\\n  ${dFlags} \\\n  -m ${email} --agree-tos --no-eff-email${stg}`;
        note = `<span class="y">${esc(T.needDnsMan)}</span>`;
      }
    }

    cmdOut.innerHTML = HL.tok(cmd, "bash");
    cmdOut.dataset.raw = cmd;
    noteOut.innerHTML = `<b>${esc(T.covTitle)}</b> <code>${sans.map(esc).join("</code>, <code>")}</code><br>${note}`;

    renderChips(base);
    updateTest();
  }

  function updateTest() {
    const base = cleanDomain(domIn.value, "example.com");
    const sans = getCertNames();
    const res = matchHost(testIn.value, sans, base);
    testOut.innerHTML = `<span class="${res.cls}">${esc(res.msg)}</span>`;
  }

  modeBtns.forEach(b => b.addEventListener("click", () => {
    mode = b.dataset.leMode;
    modeBtns.forEach(x => {
      const on = x === b;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on);
    });
    populateMethods();
    if (mode === "wildcard" && testIn.value === cleanDomain(subIn.value, "api.example.com")) {
      testIn.value = cleanDomain(domIn.value, "example.com");
    }
    update();
  }));

  [methodSel, apexChk, stgChk].forEach(el => el.addEventListener("change", update));
  [domIn, subIn, emailIn].forEach(el => el.addEventListener("input", update));
  testIn.addEventListener("input", updateTest);
  chipsBox.addEventListener("click", e => {
    const chip = e.target.closest("[data-chip]");
    if (!chip) return;
    testIn.value = chip.dataset.chip;
    updateTest();
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const raw = cmdOut.dataset.raw || cmdOut.innerText;
      try { await navigator.clipboard.writeText(raw); copyBtn.textContent = L.copied; }
      catch (e) { copyBtn.textContent = L.sel; }
      setTimeout(() => { copyBtn.textContent = L.copy; }, 1500);
    });
  }

  populateMethods();
  update();
})();
