// Shared helpers and interactive UI for every page
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem("websec:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("websec:" + k, JSON.stringify(v)); } catch (e) {} }
};
const reduceMotion = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
const TH = document.documentElement.lang === "th";
const L = TH ? {
  play: "▶ เล่นแอนิเมชัน", stop: "❚❚ หยุด", restart: "↺ เล่นใหม่", stepPrev: "◀ ก่อนหน้า", stepNext: "ถัดไป ▶", all: "แสดงทั้งหมด",
  hint: "คลิกตัวเลขแต่ละขั้น (หรือกด ▶ เล่นแอนิเมชัน) เพื่อดูคำอธิบายทีละจังหวะ",
  steps: "ขั้น", flow: "ลำดับเหตุการณ์", copy: "คัดลอก", copied: "✓ คัดลอกแล้ว", sel: "เลือก + ⌘C",
  prev: "◀ ก่อนหน้า", next: "ถัดไป ▶", stepn: "ขั้นที่", only: " (มีเฉพาะภาษานี้)", read: "✓ อ่านแล้ว",
  toc: "ในหน้านี้", qRight: "✓ ถูกต้อง!", qWrong: "✗ ยังไม่ใช่ — ดูคำอธิบายด้านล่าง:", qRetry: "↺ ลองใหม่",
  badCode: "✗ โค้ดที่มีช่องโหว่", okCode: "✓ โค้ดที่ปลอดภัย", cmpCode: "เปรียบเทียบ ✗ / ✓",
  legN: "ปกติ", legA: "โจมตี", legB: "ถูกบล็อก", legK: "ป้องกัน / ความลับ",
  allSteps: "อ่านคำอธิบายครบทั้ง {n} ขั้น",
  searchBtn: "ค้นหา / บทเรียนทั้งหมด", searchPh: "ค้นหาบทเรียน หัวข้อ คำสั่ง หรือช่องโหว่ (เช่น SQL, XSS, JWT, CORS, ufw, migration)…",
  searchEmpty: "ไม่พบบทเรียนที่ตรงกับคำค้นนี้", close: "ปิด",
  trk1: "Track #1 · ความปลอดภัยเว็บ (23 บท)", trk2: "Track #2 · Ubuntu Server & SSL (4 บท)", trk3: "Track #3 · คู่มือ Ruby on Rails API (10 บท)", trk4: "Track #4 · ฝึกพิมพ์สัมผัสเขียนโค้ด (3 บท)", trkQ: "แบบสำรวจและทดสอบความรู้"
} : {
  play: "▶ Play", stop: "❚❚ Pause", restart: "↺ Replay", stepPrev: "◀ Prev", stepNext: "Next ▶", all: "Show all",
  hint: "Click any numbered step (or press ▶ Play) to trace what happens at each stage.",
  steps: "steps", flow: "sequence flow", copy: "Copy", copied: "✓ Copied", sel: "Select + ⌘C",
  prev: "◀ prev", next: "next ▶", stepn: "step", only: " (only)", read: "✓ read",
  toc: "On this page", qRight: "✓ Correct!", qWrong: "✗ Not quite — see why:", qRetry: "↺ Try again",
  badCode: "✗ Vulnerable", okCode: "✓ Safe pattern", cmpCode: "✗ Bad vs ✓ Safe",
  legN: "normal", legA: "attack", legB: "blocked", legK: "defense / secret",
  allSteps: "Read all {n} step explanations",
  searchBtn: "All lessons / Search", searchPh: "Search any topic, attack, Rails helper, or command (e.g. SQL, XSS, JWT, CORS, ufw, migration, typing)…",
  searchEmpty: "No lessons match that search.", close: "Close",
  trk1: "Track #1 · Web Security (23 topics)", trk2: "Track #2 · Ubuntu Server & SSL (4 lessons)", trk3: "Track #3 · Ruby on Rails API Guide (10 lessons)", trk4: "Track #4 · Coding Typing (3 lessons)", trkQ: "Questionnaires & Self-Checks"
};

// Full curriculum catalog for quick search (⌘K / /) and progress indicators
const CATALOG = [
  { s: "01-introduction", n: "01", g: "1", en: ["Introduction", "Why framework defaults aren't enough on their own"], th: ["บทนำ", "ทำไมค่าเริ่มต้นของเฟรมเวิร์กอย่างเดียวถึงยังไม่พอ"], kw: "owasp weakest link defaults brakeman" },
  { s: "02-sql-injection", n: "02", g: "1", en: ["SQL Injection", "Parameterized queries, Active Record traps, Brakeman"], th: ["SQL Injection", "Query แบบ parameterize จุดเสี่ยงใน Rails และวิธีตรวจหา"], kw: "sqli union select where order pluck arel sanitize_sql_like" },
  { s: "03-unsafe-query-generation", n: "03", g: "1", en: ["Unsafe Query Generation", "When nil, arrays, or JSON objects rewrite your query"], th: ["การสร้าง Query ที่ไม่ปลอดภัย", "เมื่อ nil อาเรย์ หรือออบเจ็กต์เปลี่ยนความหมายของ query"], kw: "nosql mongodb is null deep_munge type validation zod strong params" },
  { s: "04-xss-and-other-injection", n: "04", g: "1", en: ["XSS and Other Injection", "HTML/JS/DOM XSS, CSS, Markdown, shell & header injection"], th: ["XSS และ Injection แบบอื่น", "XSS ทั้ง Stored/Reflected/DOM รวมถึง CSS, Markdown, Shell และ Header"], kw: "html_safe raw innerhtml textcontent sanitize dompurify command exec open3 crlf" },
  { s: "05-authentication", n: "05", g: "1", en: ["Authentication", "bcrypt/Argon2 hashing, user enumeration, password resets, passkeys"], th: ["การยืนยันตัวตน", "การเก็บ hash รหัสผ่าน ล็อกอินไม่ให้ข้อมูลรั่ว รีเซ็ตรหัสผ่าน และ Passkey"], kw: "password has_secure_password authenticate_by bcrypt argon2 webauthn passkey reset" },
  { s: "05b-mfa", n: "05b", g: "1", en: ["Multi-Factor Authentication", "How TOTP works, replay/brute-force defenses, why DIY OTP fails"], th: ["การยืนยันตัวตนหลายปัจจัย (MFA)", "การทำงานของ TOTP การกันซ้ำ/เดาสุ่ม และทำไม OTP ทำเองถึงอันตราย"], kw: "2fa otp totp rotp qr recovery codes rack_attack" },
  { s: "06-sessions", n: "06", g: "1", en: ["Sessions", "Cookie vs DB sessions, hijacking, replay, fixation, expiry"], th: ["การจัดการ Session", "คุกกี้เทียบกับ DB การขโมย session, replay, fixation และการหมดอายุ"], kw: "cookie_store reset_session httponly secure samesite rotation timeout" },
  { s: "07-csrf", n: "07", g: "1", en: ["Cross-Site Request Forgery", "Forged cross-site requests, tokens, SameSite, and API auth"], th: ["Cross-Site Request Forgery (CSRF)", "เมื่อเว็บอื่นแอบส่งคำขอแทนผู้ใช้ CSRF token และ SameSite"], kw: "protect_from_forgery authenticity_token x-csrf-token samesite lax origin" },
  { s: "08-user-management", n: "08", g: "1", en: ["User Management", "Credential stuffing, rate limits, CAPTCHA, log filtering, Ruby regex, IDOR"], th: ["การจัดการบัญชีผู้ใช้", "กันเดารหัสผ่าน rate limit, CAPTCHA, การกรอง log, regex และ IDOR"], kw: "brute force honeypot turnstile filter_parametersidor bola regex multiline" },
  { s: "09-mass-assignment-and-authorization", n: "09", g: "1", en: ["Mass Assignment & Authorization", "Strong parameters, BOLA/IDOR vs BFLA, policy objects"], th: ["Mass Assignment และการกำหนดสิทธิ์", "Strong parameters, สิทธิ์ระดับข้อมูลและฟังก์ชัน, Pundit"], kw: "permit expect pundit action_policy forbidden 403 404 rbac tenant" },
  { s: "10-redirection-and-files", n: "10", g: "1", en: ["Redirection and Files", "Open redirects, safe file uploads, Active Storage, path traversal"], th: ["การ Redirect และจัดการไฟล์", "Open redirect, อัปโหลดไฟล์อย่างปลอดภัย และ Path Traversal"], kw: "url_from allow_other_host send_file active_storage magic bytes svg upload" },
  { s: "11-http-security-headers", n: "11", g: "1", en: ["HTTP Security Headers", "X-Frame-Options, HSTS, CSP nonces, Permissions-Policy, CORS"], th: ["HTTP Security Headers", "Clickjacking, HSTS, CSP แบบ nonce, Permissions-Policy และ CORS"], kw: "clickjacking nosniff referrer-policy rack-cors helmet preflight" },
  { s: "12-transport-cookies-third-party", n: "12", g: "1", en: ["Transport, Cookies & 3rd-Party Scripts", "TLS redirects, __Host- cookie prefix, mixed content, SRI"], th: ["HTTPS, คุกกี้ และสคริปต์ภายนอก", "การตั้งค่า TLS, __Host- prefix, Mixed Content และ SRI"], kw: "https ssl __host- __secure- cdn integrity sha384 robots.txt" },
  { s: "13-ssrf", n: "13", g: "1", en: ["Server-Side Request Forgery", "Cloud metadata (169.254.169.254), DNS rebinding, ssrf_filter"], th: ["Server-Side Request Forgery (SSRF)", "เมื่อเซิร์ฟเวอร์ถูกหลอกให้ดึง URL ภายในระบบและ Cloud Metadata"], kw: "169.254.169.254 imdsv2 uri.open webhook avatar ssrf_filter" },
  { s: "14-deserialization-and-xxe", n: "14", g: "1", en: ["Deserialization and XXE", "Marshal/YAML RCE gadgets, safe parsers, XML external entities"], th: ["Deserialization และ XXE", "ช่องโหว่รันโค้ดจาก Marshal/YAML และ XML External Entities"], kw: "marshal.load yaml.safe_load json nokogiri billion laughs rce" },
  { s: "15-environmental-security", n: "15", g: "1", en: ["Environmental Security", "Rails credentials, master.key, fail-fast boot, leaked keys"], th: ["ความปลอดภัยของ Secret และสภาพแวดล้อม", "การเก็บคีย์ความลับ credentials.yml.enc และการรับมือเมื่อคีย์รั่ว"], kw: "env dotenv secret_key_base gitignore gitleaks vault rotation" },
  { s: "16-cryptography", n: "16", g: "1", en: ["Cryptography & Data Protection", "Encoding vs hashing vs encryption vs signing, RNG, timing attacks"], th: ["การเข้ารหัสและปกป้องข้อมูล", "แยกแยะ Base64, Hash, Encryption, Signature และ Timing Attack"], kw: "aes-gcm sha256 hmac securerandom secure_compare encrypts active_record_encryption" },
  { s: "17-dependencies-and-cves", n: "17", g: "1", en: ["Dependencies and CVEs", "Transitive vulnerabilities, bundler-audit, conservative patching"], th: ["การดูแล Dependency และ CVE", "ช่องโหว่ในไลบรารี การอัปเดตเฉพาะจุดด้วยความเสี่ยงต่ำ"], kw: "npm audit bundle update conservative dependabot lockfile semver supply chain" },
  { s: "18-intranet-and-admin", n: "18", g: "1", en: ["Intranet and Admin Security", "Isolating admin panels, blind XSS, step-up auth, audit trails"], th: ["ความปลอดภัยของระบบภายในและหน้า Admin", "การแยกโดเมนจำกัดวงความเสียหาย, XSS ในหน้าแอดมิน และ Audit Log"], kw: "subdomain vpn superadmin re-auth internal tools" },
  { s: "19-misconfiguration-and-errors", n: "19", g: "1", en: ["Misconfiguration & Error Handling", "Debug leaks, exposed dashboards, failing closed, transactions"], th: ["การตั้งค่าผิดพลาดและการจัดการ Error", "ปิดหน้า debug, ล็อกหน้า dashboard, หลักการ Fail Closed และ Transaction"], kw: "sidekiq .git 500 rescue timeout fail-open fail-closed" },
  { s: "20-insecure-design", n: "20", g: "1", en: ["Insecure Design & Business Logic", "STRIDE threat modeling, race conditions, atomic locks, server pricing"], th: ["ช่องโหว่เชิงออกแบบและ Business Logic", "STRIDE, Race Condition, การล็อกแถวข้อมูล และไม่เชื่อราคาจากฝั่งเบราว์เซอร์"], kw: "coupon double spend with_lock update_all check_constraint stride" },
  { s: "21-logging-and-incident-response", n: "21", g: "1", en: ["Logging, Alerting & Incident Response", "What to log vs redact, JSON logs, actionable alerts, PDPA 72h runbook"], th: ["การเก็บ Log การแจ้งเตือน และรับมือเหตุฉุกเฉิน", "สิ่งที่ต้องเก็บและห้ามเก็บ, Log Injection, ตั้งเตือน และขั้นตอนรับมือ"], kw: "log injection siem pdpa gdpr breach contain" },
  { s: "22-additional-resources", n: "22", g: "1", en: ["Additional Resources", "Official advisories, OWASP cheat sheets, Mozilla tools, practice labs"], th: ["แหล่งเรียนรู้เพิ่มเติม", "ช่องทางติดตามช่องโหว่ OWASP, Mozilla และแล็บฝึกโจมตี"], kw: "portswigger juice shop observatory ssl labs nist" },
  { s: "s01-ubuntu-server-setup", n: "s01", g: "2", en: ["Ubuntu Server Setup", "SSH keys, sudo user, disable root, ufw firewall, Docker, nvm, rvm, pyenv"], th: ["ตั้งค่า Ubuntu Server ตั้งแต่ศูนย์", "SSH key, สร้าง sudo user, ปิด root, ตั้ง ufw, Docker, nvm, rvm, pyenv"], kw: "linux sshd_config authorized_keys fail2ban swap unattended-upgrades 24.04" },
  { s: "s02-ubuntu-server-folders", n: "s02", g: "2", en: ["Ubuntu Server Folders", "Every directory under /, what lives where, disk cleanup & backups"], th: ["โครงสร้างโฟลเดอร์ใน Ubuntu Server", "ทุกโฟลเดอร์ตั้งแต่ / คืออะไร อะไรแก้ไขได้ วิธีเช็กดิสก์เต็มและสำรองข้อมูล"], kw: "etc var usr srv home opt tmp proc systemd nginx postgres journalctl du df" },
  { s: "s03-lets-encrypt-ssl", n: "s03", g: "2", en: ["Let's Encrypt SSL Certificates", "Single-domain (HTTP-01) and wildcard (DNS-01) certificates with Certbot"], th: ["ขอ SSL Certificate ด้วย Let's Encrypt", "แยกครบทั้งแบบ 1 โดเมน (HTTP-01) และแบบ Wildcard (DNS-01) พร้อมต่ออายุอัตโนมัติ"], kw: "ssl tls https certbot letsencrypt acme http-01 dns-01 wildcard fullchain privkey nginx cloudflare txt renew" },
  { s: "s04-how-ssl-works", n: "s04", g: "2", en: ["How SSL / TLS Works", "Certificates, CAs, public/private vs session keys & TLS 1.3 handshake — zero math"], th: ["SSL / TLS ทำงานอย่างไร", "เข้าใจ Certificate, CA, กุญแจคู่ vs Session Key และ TLS 1.3 แบบไม่มีคณิตศาสตร์"], kw: "ssl tls https certificate ca root intermediate handshake symmetric asymmetric public private key forward secrecy sni mitm" },
  { s: "r01-rails-api-app", n: "r01", g: "3", en: ["A Rails API App", "API-only mode, request lifecycle, folder tour, UUIDv7 & error conventions"], th: ["รู้จักแอป Rails แบบ API", "โหมด API-only วงจรชีวิตของ Request โครงสร้างโฟลเดอร์ และ UUIDv7"], kw: "actioncontroller::api cors uuid app_error to_bool frozen_string_literal" },
  { s: "r02-rails-commands", n: "r02", g: "3", en: ["Rails Commands", "server, console --sandbox, generators, routes, test, per-env credentials"], th: ["คำสั่ง Rails ที่ใช้ทุกวัน", "server, console --sandbox, generator, routes, test และ credentials แยกตามสภาพแวดล้อม"], kw: "bin/rails puma runner master_key development.yml.enc" },
  { s: "r03-migrations", n: "r03", g: "3", en: ["Migrations", "db:migrate, rollback, STEP/VERSION, partial unique indexes & schema rules"], th: ["การจัดการฐานข้อมูลด้วย Migration", "สร้าง/ย้อนกลับ migration, partial unique index สำหรับ soft delete และกฎที่ต้องรู้"], kw: "schema.rb change_column foreign_key deleted_at soft_delete" },
  { s: "r04-models", n: "r04", g: "3", en: ["Models and ApplicationRecord", "Associations, validations, scopes, AASM states, JSON shapes, SoftDeletable"], th: ["Model และ ApplicationRecord", "Association, Validation, Scope, สถานะ AASM, Serializer และ Soft Delete"], kw: "belongs_to has_many paper_trail ransack as_admin_json aasm" },
  { s: "r05-model-callbacks", n: "r05", g: "3", en: ["Model Callbacks", "Exact Active Record hook order, before_validation vs after_commit, gotchas"], th: ["ลำดับการทำงานของ Model Callback", "ลำดับ Hook ทั้งหมดตั้งแต่ validation ถึง commit และข้อควรระวัง"], kw: "before_save after_save update_columns define_model_callbacks transaction" },
  { s: "r06-controllers", n: "r06", g: "3", en: ["Controllers & API Hierarchy", "Base controllers, scoped lookups, strong params, rescue_from JSON errors"], th: ["Controller และลำดับชั้นของ API", "การสืบทอด Controller, การกรองสิทธิ์และแปลง Exception เป็น JSON"], kw: "admin client public status codes 400 401 403 404 paginate" },
  { s: "r07-controller-callbacks", n: "r07", g: "3", en: ["Controller Callbacks", "before_action filter chains, X-Requested-With, JWT client auth, skipping"], th: ["Controller Callback และการกรอง Request", "การทำงานของ before_action, ตรวจสิทธิ์ และการใช้ skip_before_action"], kw: "verify_x_requested_with check_permissions skip around_action" },
  { s: "r08-where-code-goes", n: "r08", g: "3", en: ["Controllers, Models or Services?", "Splitting HTTP, data rules, external services, and background jobs cleanly"], th: ["วางโค้ดไว้ที่ไหนดี: Controller, Model หรือ Service?", "หลักการแยกหน้าที่ระหว่าง HTTP, กฎข้อมูล, ระบบภายนอก และ Background Job"], kw: "architecture token_service directory_service activejob webhook" },
  { s: "r09-rest-routes", n: "r09", g: "3", en: ["RESTful and Resourceful Routes", "Designing clean API paths, member actions, reading rails routes, helpers"], th: ["การออกแบบ Route แบบ RESTful", "ตั้งชื่อ URL ให้ถูกหลัก, member/collection route และการใช้ Named Helper"], kw: "resources namespace _path _url member collection verbs" },
  { s: "r10-testing", n: "r10", g: "3", en: ["Testing the API", "Fixtures, model unit tests, integration tests, stubbing external services"], th: ["การเขียนชุดทดสอบ API (Minitest)", "การใช้ Fixture, ทดสอบ Model, ทดสอบ Endpoint จริง และการ Stub Service"], kw: "minitest assert_response admin_integration_test parallel" },
  { s: "t01-touch-typing", n: "t01", g: "4", en: ["Touch Typing for Programmers", "10-finger home row, opposite-hand Shift, coding symbols & 5 interactive drills"], th: ["ฝึกวางนิ้วพิมพ์สัมผัสสำหรับโปรแกรมเมอร์", "แถวเหย้า F/J การกด Shift สลับมือ โซนสัญลักษณ์นิ้วก้อยขวา และแบบฝึก 5 ด่าน"], kw: "typing keyboard wpm qwerty fingers touch home row shift symbols" },
  { s: "t02-typing-trainer", n: "t02", g: "4", noRead: 1, en: ["Coding Typing Game", "Adaptive WPM trainer for JS, Python, C#, Go, Rust, Rails, Git, Bash & Linux"], th: ["เกมฝึกพิมพ์โค้ดและคำสั่ง", "ฝึกพิมพ์ JS, Python, C#, Go, Rust, Rails, Git, Bash, Linux ปรับคำยากตามความคล่อง"], kw: "typing game wpm speed trainer javascript python csharp c# go golang rust git bash linux rails benchmark" },
  { s: "t03-typing-progress", n: "t03", g: "4", noRead: 1, en: ["Typing Progress & Improvement", "Saved round history, +WPM improvement chart, per-stack stats & weak-key heatmap"], th: ["สถิติและพัฒนาการการพิมพ์", "บันทึกทุกรอบในเบราว์เซอร์ กราฟพัฒนาการ WPM แยกหมวดภาษา และแผนผังปุ่มที่กดพลาด"], kw: "typing progress stats wpm history chart heatmap localstorage improvement" },
  { s: "q1-developer-survey", n: "Q1", g: "q", en: ["Developer Security Survey", "50-question hands-on security check across all chapters"], th: ["แบบทดสอบความปลอดภัยสำหรับนักพัฒนา", "50 ข้อวัดความเข้าใจครบทุกบท พร้อมเฉลยละเอียด"], kw: "quiz exam test assessment developer" },
  { s: "q2-awareness-survey", n: "Q2", g: "q", en: ["Cyber Threat Awareness Survey", "10-minute phishing, password, AI & device safety check for everyone"], th: ["แบบสำรวจความตระหนักรู้ภัยไซเบอร์", "สำหรับพนักงานทุกคน เช็กความรู้และพฤติกรรมปลอดภัยในชีวิตประจำวัน"], kw: "phishing wifi usb qr deepfake habits non-technical" }
];

// remember language choice; root EN index redirects to Thai if chosen before
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-setlang]"); if (a) store.set("uilang", a.dataset.setlang); });
if (!TH && document.body.dataset.slug === "index" && store.get("uilang", "en") === "th" && !location.hash) location.replace("th/index.html");
const LANG_LABEL = { rails: "Ruby · Rails", node: "JavaScript · Node" };

// code language switcher: rails (default) / node, falls back per block
function setLang(l) {
  document.documentElement.dataset.lang = l;
  $$(".langsw button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
  $$(".code").forEach(c => {
    const pres = $$("pre[data-lang]", c); if (!pres.length) return;
    const pick = pres.find(p => p.dataset.lang === l) || pres[0];
    pres.forEach(p => p.classList.toggle("show", p === pick));
    $$(".cb-tabs button", c).forEach(b => b.classList.toggle("on", b.dataset.l === pick.dataset.lang));
    const lbl = $(".lbl", c);
    if (lbl) lbl.textContent = LANG_LABEL[pick.dataset.lang] + (pick.dataset.lang !== l ? L.only : "");
    updateCodeBadge(c, pick);
  });
  store.set("lang2", l);
}

function updateCodeBadge(c, pre) {
  const tag = $(".cb-tag", c); if (!tag || !pre) return;
  const dl = c.dataset.label || "";
  const hasBad = !!$(".bad", pre) || dl.includes("✗");
  const hasOk = !!$(".ok", pre) || dl.includes("✓");
  if (hasBad && hasOk) { tag.className = "cb-tag cmp"; tag.textContent = L.cmpCode; tag.hidden = false; }
  else if (hasBad) { tag.className = "cb-tag bad"; tag.textContent = L.badCode; tag.hidden = false; }
  else if (hasOk) { tag.className = "cb-tag ok"; tag.textContent = L.okCode; tag.hidden = false; }
  else { tag.hidden = true; }
}

/* ---------- syntax highlighting: ruby, javascript, bash, yaml ---------- */
const HL = (() => {
  const words = s => new Set(s.split(" "));
  const KW = {
    ruby: words("alias and begin break case class def defined? do else elsif end ensure for if in module next not or redo rescue retry return super then undef unless until when while yield require require_relative include extend prepend private protected public attr_accessor attr_reader attr_writer raise loop lambda proc"),
    js: words("as async await break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch throw try typeof var void while with yield require module exports"),
    bash: words("if then else elif fi for while until do done case esac in function select time"),
    yaml: words("true false null yes no")
  };
  const LIT = { ruby: words("true false nil self __FILE__"), js: words("true false null undefined NaN Infinity this") };
  const span = (cls, s) => cls ? `<span class="${cls}">${esc(s)}</span>` : esc(s);
  function closeOf(src, i, open, close) {
    for (let d = 0; i < src.length; i++) { if (src[i] === "\\") { i++; continue; } if (src[i] === open) d++; else if (src[i] === close && --d === 0) return i + 1; }
    return src.length;
  }
  function str(src, i, q, interp, lang) {
    let out = "", buf = q, j = i + 1;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === "\\") { buf += src.slice(j, j + 2); j++; continue; }
      if (c === "\n" && q !== "`") break;
      if (interp && c === interp && src[j + 1] === "{") {
        const end = closeOf(src, j + 1, "{", "}");
        out += span("hs", buf) + span("hk", interp + "{") + tok(src.slice(j + 2, end - 1), lang) + span("hk", "}");
        buf = ""; j = end - 1; continue;
      }
      buf += c;
      if (c === q) { j++; break; }
    }
    return [out + span("hs", buf), j];
  }
  const PAIR = { "(": ")", "[": "]", "{": "}", "<": ">" };
  function tok(src, lang, st = { cmd: true }) {
    if (lang === "yaml") {
      return src.split("\n").map(line => {
        const cm = line.match(/^(\s*)(#.*)$/);
        if (cm) return esc(cm[1]) + span("c", cm[2]);
        const kv = line.match(/^(\s*-?\s*)([A-Za-z0-9_.-]+)(:)(\s*)(.*)$/);
        if (!kv) return esc(line);
        const rest = kv[5], hc = rest.indexOf(" #");
        const val = hc >= 0 ? rest.slice(0, hc) : rest, tail = hc >= 0 ? rest.slice(hc) : "";
        return esc(kv[1]) + span("hk", kv[2] + kv[3]) + esc(kv[4]) + (KW.yaml.has(val.trim()) ? span("hn", val) : span("hs", val)) + (tail ? span("c", tail) : "");
      }).join("\n");
    }
    let out = "", i = 0, plain = "";
    const flush = () => { out += esc(plain); plain = ""; };
    const emit = (cls, s) => { flush(); out += span(cls, s); i += s.length; };
    const at = re => { re.lastIndex = i; const m = re.exec(src); return m && m[0]; };
    const before = () => src.slice(Math.max(0, i - 24), i);
    const regexOK = () => { const b = before().trimEnd(); return !/[\w)\]}"'`<]$/.test(b) || /\b(return|typeof|when|if|unless|and|or|not)$/.test(b); };
    while (i < src.length) {
      const c = src[i]; let m;
      if (lang === "bash") {
        if (c === "\n") { plain += c; i++; st.cmd = true; continue; }
        if (c === " " || c === "\t") { plain += c; i++; continue; }
        if (c === "#" && (i === 0 || /\s/.test(src[i - 1]))) { emit("c", at(/#.*/y)); continue; }
        if (st.cmd && (m = at(/\$ (?=\S)/y)) && (i === 0 || src[i - 1] === "\n")) { emit("c", m); continue; }
        if (c === "'") { emit("hs", at(/'[^']*'?/y)); st.cmd = false; continue; }
        if (c === '"') { emit("hs", at(/"(?:\\.|[^"\\])*"?/y)); st.cmd = false; continue; }
        if ((m = at(/\$\(/y))) { emit("hk", m); (st.sub = st.sub || []).push(st.cmd); st.cmd = true; continue; }
        if (c === ")" && st.sub && st.sub.length) { emit("hk", c); st.cmd = st.sub.pop(); continue; }
        if ((m = at(/\$(?:\{[^}]*\}|\w+|[?#@*!$])/y))) { emit("hv", m); st.cmd = false; continue; }
        if ((m = at(/&&|\|\||[|;&]/y))) { emit("hk", m); st.cmd = true; continue; }
        if ((m = at(/\d*>>?(?:&\d)?|</y))) { emit("hk", m); continue; }
        if ((m = at(/\\(?=\n)/y))) { emit("hk", m); continue; }
        if ((m = at(/[^\s|;&<>"'$()]+/y))) {
          const env = st.cmd && at(/[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|[^\s|;&$()"']*)/y);
          if (env) { emit("hv", env); continue; }
          if (st.cmd) { emit(KW.bash.has(m) ? "hk" : "hf", m); st.cmd = KW.bash.has(m) || m === "sudo" || m === "env" || m === "time"; }
          else if (m[0] === "-") emit("ho", m);
          else { plain += m; i += m.length; }
          continue;
        }
        plain += c; i++; continue;
      }
      if (lang === "ruby") {
        if ((m = at(/<%#[\s\S]*?%>/y))) { emit("c", m); continue; }
        if ((m = at(/<%[=-]?|-?%>/y))) { emit("hk", m); continue; }
        if (c === "#") { emit("c", at(/#.*/y)); continue; }
        if (c === '"' || c === "`" || c === "'") { flush(); const [h, j] = str(src, i, c, c === "'" ? null : "#", lang); out += h; i = j; continue; }
        if ((m = at(/%[wWiIqQr]?[[({<]/y))) { const o = m[m.length - 1], end = closeOf(src, i + m.length - 1, o, PAIR[o]); emit("hs", src.slice(i, end) + (at(/[imx]*/y) || "")); continue; }
        if (c === ":" && src[i + 1] !== ":" && !/[\w:]/.test(src[i - 1] || "") && (m = at(/:(?:[A-Za-z_]\w*[?!=]?|"[^"]*")/y))) { emit("hn", m); continue; }
        if ((m = at(/[A-Za-z_]\w*[?!]?:(?![:\w])/y)) && !/[\w@$]/.test(src[i - 1] || "")) { emit("hn", m); continue; }
        if ((m = at(/@@?\w+|\$\w+/y))) { emit("hv", m); continue; }
      } else {
        if ((m = at(/\/\/.*|\/\*[\s\S]*?(?:\*\/|$)/y))) { emit("c", m); continue; }
        if (c === "`" || c === '"' || c === "'") { flush(); const [h, j] = str(src, i, c, c === "`" ? "$" : null, lang); out += h; i = j; continue; }
      }
      if (c === "/" && regexOK() && (m = at(/\/(?![*\/\s])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n])+\/[a-z]*/y))) { emit("hs", m); continue; }
      if ((m = at(/\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?/iy)) && !/\w/.test(src[i - 1] || "")) { emit("hn", m); continue; }
      if ((m = at(/[A-Za-z_$][\w$]*[?!]?/y))) {
        if (lang === "js" && /[?!]$/.test(m)) m = m.slice(0, -1);
        if (!/[\w$]/.test(src[i - 1] || "")) {
          if (src[i - 1] !== "." && KW[lang].has(m)) { emit("hk", m); continue; }
          if (LIT[lang].has(m)) { emit("hn", m); continue; }
          if (/^[A-Z]/.test(m)) { emit("ht", m); continue; }
          if (/\b(def|function)\s+(self\.)?$/.test(before()) || src[i + m.length] === "(") { emit("hf", m); continue; }
        }
        plain += m; i += m.length; continue;
      }
      plain += c; i++;
    }
    flush();
    return out;
  }
  function langOf(pre) {
    const box = pre.closest(".code"); if (!box) return null;
    const l = (pre.dataset.lang || (box.dataset.label || "").split(/\s/)[0]).toLowerCase();
    return { rails: "ruby", ruby: "ruby", node: "js", js: "js", javascript: "js", shell: "bash", bash: "bash", sh: "bash", yaml: "yaml", yml: "yaml" }[l] || null;
  }
  function pre(el) {
    const lang = langOf(el); if (!lang) return;
    const st = { cmd: true };
    Array.from(el.childNodes).forEach(n => {
      if (n.nodeType !== 3) { st.cmd = /\n$/.test(n.textContent); return; }
      const t = document.createElement("template"); t.innerHTML = tok(n.textContent, lang, st);
      n.replaceWith(t.content);
    });
  }
  return { tok, pre };
})();
$$(".code pre").forEach(HL.pre);

// Code block top toolbar: non-overlapping label, inline Rails/Node tabs, status badge, copy button
$$(".code").forEach(c => {
  const bar = document.createElement("div"); bar.className = "code-bar";
  const left = document.createElement("div"); left.className = "cb-left";
  const pres = $$("pre[data-lang]", c);
  if (pres.length > 1) {
    const tabs = document.createElement("span"); tabs.className = "cb-tabs";
    pres.forEach(p => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.l = p.dataset.lang;
      b.textContent = p.dataset.lang === "rails" ? "Rails" : p.dataset.lang === "node" ? "Node" : p.dataset.lang;
      b.onclick = () => setLang(p.dataset.lang);
      tabs.appendChild(b);
    });
    left.appendChild(tabs);
  }
  const lbl = document.createElement("span"); lbl.className = "lbl";
  if (!pres.length) lbl.textContent = c.dataset.label || "code";
  left.appendChild(lbl);
  const tag = document.createElement("span"); tag.className = "cb-tag"; tag.hidden = true;
  left.appendChild(tag);
  bar.appendChild(left);

  const btn = document.createElement("button"); btn.className = "copy"; btn.type = "button"; btn.textContent = L.copy;
  btn.addEventListener("click", async () => {
    const vis = $$("pre", c).filter(p => getComputedStyle(p).display !== "none");
    try { await navigator.clipboard.writeText(vis.map(p => p.innerText).join("\n")); btn.textContent = L.copied; }
    catch (e) { btn.textContent = L.sel; }
    setTimeout(() => btn.textContent = L.copy, 1500);
  });
  bar.appendChild(btn);
  c.prepend(bar);
  if (!pres.length) updateCodeBadge(c, $("pre", c));
});

// Hide global code: rails/node switcher when the current page has no multi-lang code blocks (except index)
if (!$$(".code pre[data-lang]").length && document.body.dataset.slug !== "index") {
  const sw = $(".langsw"); if (sw) sw.hidden = true;
}
$$(".langsw button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
setLang(LANG_LABEL[store.get("lang2", "rails")] ? store.get("lang2", "rails") : "rails");

// tabs
$$(".tabs").forEach((t, ti) => {
  const tabs = $$(":scope > [role=tablist] > [role=tab]", t), panels = $$(":scope > [role=tabpanel]", t);
  tabs.forEach((b, i) => {
    b.id = b.id || `tab-${ti}-${i}`; b.type = "button";
    panels[i].setAttribute("aria-labelledby", b.id);
    b.addEventListener("click", () => tabs.forEach((x, j) => { x.setAttribute("aria-selected", i === j); panels[j].hidden = i !== j; }));
  });
  tabs.forEach((x, j) => { x.setAttribute("aria-selected", j === 0); panels[j].hidden = j !== 0; });
});

// step-through walkthroughs
$$(".steps").forEach(s => {
  const steps = $$(".step", s); let i = 0;
  const nav = document.createElement("div"); nav.className = "nav";
  nav.innerHTML = `<button class="btn" type="button">${L.prev}</button><button class="btn" type="button">${L.next}</button><span></span>`;
  s.appendChild(nav);
  const [p, n, lab] = nav.children;
  const show = () => { steps.forEach((x, j) => x.classList.toggle("cur", j === i)); lab.textContent = `${L.stepn} ${i + 1}/${steps.length}`; p.disabled = i === 0; n.disabled = i === steps.length - 1; };
  p.onclick = () => { if (i > 0) { i--; show(); } };
  n.onclick = () => { if (i < steps.length - 1) { i++; show(); } };
  show();
});

// Universal interactive quizzes (.quiz) with retry option
$$(".quiz").forEach(q => {
  if (q.dataset.bound) return;
  q.dataset.bound = "1";
  const bs = $$(".opts button", q), a = +q.dataset.a, ex = $(".explain", q);
  const origEx = ex ? ex.innerHTML : "";
  bs.forEach((b, j) => b.addEventListener("click", () => {
    if (q.classList.contains("done")) return;
    q.classList.add("done");
    const ok = j === a;
    b.classList.add(ok ? "right" : "wrong");
    bs[a].classList.add("right");
    bs.forEach(x => x.disabled = true);
    if (ex) {
      ex.innerHTML = `<b style="color:var(${ok ? "--green" : "--red"})">${ok ? L.qRight : L.qWrong}</b> ${origEx}` +
        (!ok ? ` <button type="button" class="btn q-retry">${L.qRetry}</button>` : "");
      const retry = $(".q-retry", ex);
      if (retry) retry.onclick = () => {
        q.classList.remove("done");
        bs.forEach(x => { x.classList.remove("right", "wrong"); x.disabled = false; });
        ex.innerHTML = origEx;
      };
    }
  }));
});

/* ---------- animated sequence diagrams ----------
   Shows full diagram cleanly by default; click any step pill, SVG row, Prev/Next, or Play! */
const SVGNS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
$$(".anim").forEach(box => {
  const actors = box.dataset.actors.split("|"), steps = JSON.parse(box.querySelector("script").textContent);
  const W = 720, top = 44, rowH = 38, H = top + 18 + steps.length * rowH + 10;
  const xs = actors.map((_, i) => 64 + i * ((W - 128) / Math.max(actors.length - 1, 1)));
  const pillsHtml = steps.map((s, j) => `<button type="button" class="${s.k || "n"}" data-st="${j}" title="${L.stepn} ${j + 1}">${j + 1}</button>`).join("");
  const allNotesHtml = steps.map(s => `<li>${s.c || esc(s.l)}</li>`).join("");
  box.insertAdjacentHTML("afterbegin",
    `<header><b>${esc(box.dataset.title || L.flow)} <span class="n">· ${steps.length} ${L.steps}</span></b>` +
    `<span class="ctl"><button class="btn play" type="button" data-a="play">${L.play}</button><button class="btn stop" type="button" data-a="stop">${L.stop}</button><button class="btn" type="button" data-a="prev">${L.stepPrev}</button><button class="btn" type="button" data-a="step">${L.stepNext}</button><button class="btn" type="button" data-a="all">${L.all}</button></span></header>` +
    `<div class="stage"></div>` +
    `<div class="ctrl"><div class="step-pills">${pillsHtml}<span class="anim-leg"><i><span style="color:var(--fg)">──▶</span> ${L.legN}</i><i><span style="color:var(--red)">──▶</span> ${L.legA}</i><i><span style="color:var(--red)">--✗</span> ${L.legB}</i><i><span style="color:var(--green)">──▶</span> ${L.legK}</i></span></div>` +
    `<div class="cap">${L.hint}</div>` +
    `<details class="all-steps"><summary>${L.allSteps.replace("{n}", steps.length)}</summary><ol>${allNotesHtml}</ol></details></div>`);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": box.dataset.title || "sequence diagram" }, $(".stage", box));
  actors.forEach((a, idx) => {
    svgEl("line", { class: "life", x1: xs[idx], y1: top, x2: xs[idx], y2: H - 6 }, svg);
    const w = Math.max(92, a.length * 7.8 + 18);
    svgEl("rect", { class: "actor-box", x: xs[idx] - w / 2, y: 6, width: w, height: 28, rx: 5 }, svg);
    svgEl("text", { class: "actor-txt", x: xs[idx], y: 24 }, svg).textContent = a;
  });
  const groups = steps.map((s, idx) => {
    const y = top + 26 + idx * rowH, g = svgEl("g", { class: "step-g" }, svg);
    // Invisible hit rect so clicking anywhere on a step row selects it easily
    svgEl("rect", { x: 0, y: y - 18, width: W, height: rowH - 2, fill: "transparent" }, g);
    svgEl("text", { class: "num", x: 20, y: y + 4 }, g).textContent = idx + 1;
    if (s.n !== undefined) {
      const x = xs[s.n], w = Math.min(Math.max(124, s.l.length * 7.2 + 18), 320);
      const cx = Math.min(Math.max(x, w / 2 + 26), W - w / 2 - 6);
      const ng = svgEl("g", { class: "note " + (s.k || "") }, g);
      svgEl("rect", { x: cx - w / 2, y: y - 13, width: w, height: 24, rx: 4 }, ng);
      svgEl("text", { x: cx, y: y + 4 }, ng).textContent = s.l;
      s._from = s._to = cx; s._y = y;
    } else {
      const x1 = xs[s.f], x2 = xs[s.t], dir = x2 > x1 ? 1 : -1, k = s.k || "n";
      const mg = svgEl("g", { class: "msg " + k }, g);
      const end = k === "b" ? x1 + (x2 - x1) * 0.62 : x2 - dir * 6;
      svgEl("line", { x1, y1: y, x2: end, y2: y }, mg);
      if (k === "b") { svgEl("text", { class: "x", x: end + dir * 8, y: y + 6 }, mg).textContent = "✗"; }
      else svgEl("path", { class: "hd", d: `M${x2 - dir * 2},${y} l${-dir * 9},-5 l0,10 z` }, mg);
      svgEl("text", { x: (x1 + x2) / 2, y: y - 7 }, mg).textContent = s.l;
      s._from = x1; s._to = end; s._y = y;
    }
    g.addEventListener("click", () => { halt(); i = idx; show(i); });
    return g;
  });
  const cap = $(".cap", box), pills = $$(".step-pills button[data-st]", box);
  let i = -1, timer = null;
  const syncPills = n => pills.forEach((p, j) => p.classList.toggle("cur", j === n));
  const caption = n => { const s = steps[n]; cap.innerHTML = `<b>${L.stepn} ${n + 1}/${steps.length}:</b> ${s.c || esc(s.l)}`; };
  function show(n) {
    box.classList.add("playing");
    groups.forEach((g, j) => { g.classList.toggle("on", j <= n); g.classList.toggle("cur", j === n); });
    syncPills(n);
    caption(n);
    const s = steps[n];
    if (!reduceMotion && s._from !== s._to && svg.animate) {
      const p = svgEl("circle", { class: "pkt" + (s.k === "a" || s.k === "b" ? " a" : ""), r: 5, cx: s._from, cy: s._y }, svg);
      const an = p.animate([{ transform: "translateX(0)" }, { transform: `translateX(${s._to - s._from}px)` }], { duration: 600, easing: "ease-in-out", fill: "forwards" });
      an.onfinish = () => setTimeout(() => p.remove(), 120);
    }
  }
  const playing = on => box.classList.toggle("is-playing", on);
  function halt() { clearInterval(timer); timer = null; playing(false); }
  function showAll() { halt(); i = -1; box.classList.remove("playing"); groups.forEach(g => g.classList.remove("on", "cur")); syncPills(-1); cap.textContent = L.hint; }
  function play() {
    halt(); if (i >= steps.length - 1) i = -1;
    playing(true);
    const tick = () => {
      i++; show(i);
      if (i >= steps.length - 1) {
        clearInterval(timer); timer = null; playing(false);
      }
    };
    tick();
    if (i < steps.length - 1) timer = setInterval(tick, reduceMotion ? 1400 : 1850);
  }
  $("[data-a=play]", box).onclick = () => play();
  $("[data-a=stop]", box).onclick = () => halt();
  $("[data-a=prev]", box).onclick = () => { halt(); i = i <= 0 ? steps.length - 1 : i - 1; show(i); };
  $("[data-a=step]", box).onclick = () => { halt(); i = i >= steps.length - 1 ? 0 : i + 1; show(i); };
  $("[data-a=all]", box).onclick = () => showAll();
  pills.forEach((p, idx) => p.onclick = () => { halt(); i = idx; show(i); });
});

// Auto Table of Contents & anchor IDs on multi-section lessons
(() => {
  const slug = document.body.dataset.slug || "";
  if (!/^(0|1|2|s0|r0|r1|t0)/.test(slug) || slug === "index") return;
  const col = $("main > .col"); if (!col) return;
  const h2s = $$(":scope > h2", col);
  if (h2s.length < 3) return;
  h2s.forEach((h, idx) => {
    if (!h.id) {
      const base = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      h.id = base || ("sec-" + (idx + 1));
    }
  });
  if ($(".toc", col)) return;
  const toc = document.createElement("nav");
  toc.className = "toc";
  toc.setAttribute("aria-label", L.toc);
  const items = h2s.map(h => {
    const clean = h.textContent.replace(/^\d+\.\d+\s+/, "").trim();
    return `<li><a href="#${esc(h.id)}">${esc(clean)}</a></li>`;
  }).join("");
  toc.innerHTML = `<b>${L.toc}</b><ol>${items}</ol>`;
  const anchor = $(":scope > .tldr", col) || $(":scope > .rp", col) || $(":scope > .note", col) || $(":scope > .lede", col) || $(":scope > h1", col);
  if (anchor) anchor.insertAdjacentElement("afterend", toc);
})();

// "mark as read" progress + update nav indicators live
function refreshNavReadState() {
  $$("nav.top a[href]").forEach(a => {
    if (a.classList.contains("trk")) return;
    const m = a.getAttribute("href").match(/([^\/#]+)\.html$/);
    if (!m || m[1] === "index") return;
    a.classList.toggle("is-read", !!store.get("read:" + m[1], false));
  });
  const counts = { "1": [0, 0], "2": [0, 0], "3": [0, 0], "4": [0, 0] };
  CATALOG.forEach(it => {
    if (!counts[it.g] || it.noRead) return;
    counts[it.g][1]++;
    if (store.get("read:" + it.s, false)) counts[it.g][0]++;
  });
  $$("nav.top a.trk").forEach((a, idx) => {
    const g = String(idx + 1);
    if (!counts[g]) return;
    let badge = $(".trk-cnt", a);
    const [done, total] = counts[g];
    if (done > 0) {
      if (!badge) { badge = document.createElement("span"); badge.className = "trk-cnt"; a.appendChild(badge); }
      badge.textContent = `${done}/${total}`;
    } else if (badge) badge.remove();
  });
}
(() => {
  const m = $(".readmark input");
  if (m) {
    const key = "read:" + document.body.dataset.slug;
    m.checked = store.get(key, false);
    m.addEventListener("change", () => { store.set(key, m.checked); refreshNavReadState(); });
  }
  $$(".card[data-slug]").forEach(c => {
    if (!c.classList.contains("survey") && store.get("read:" + c.dataset.slug, false)) {
      c.classList.add("read");
      const st = $(".st", c); if (st) st.textContent = L.read;
    }
  });
  refreshNavReadState();
})();

// each h3 takes the importance colour of the h2 section it sits in
(() => {
  let sec = "";
  $$("main h2, main h3").forEach(h => { if (h.tagName === "H2") sec = (h.className.match(/\bh-\w+/) || [""])[0]; else if (sec) h.dataset.sec = sec; });
})();

// Sticky header height, reading scroll progress bar, and Curriculum / Search Modal (⌘K or /)
(() => {
  const hdr = $(".hdr"); if (!hdr) return;

  // Reading scroll progress bar on lesson pages
  const slug = document.body.dataset.slug || "";
  if (slug && slug !== "index" && !slug.startsWith("q")) {
    const prog = document.createElement("div"); prog.className = "read-prog"; prog.innerHTML = "<span></span>";
    hdr.appendChild(prog);
    const bar = $("span", prog);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 80 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0) + "%";
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Quick Search / Curriculum Modal
  const tb = $(".titlebar", hdr), by = $(".by", hdr);
  if (tb && by) {
    const sb = document.createElement("button");
    sb.type = "button"; sb.className = "search-btn";
    sb.innerHTML = `<span>⌕ ${esc(L.searchBtn)}</span><kbd>/</kbd>`;
    by.insertAdjacentElement("beforebegin", sb);

    let modal = null, activeIdx = 0, visibleLinks = [];
    const hrefFor = s => {
      if (!TH) return s + ".html";
      return s + ".html";
    };
    let searchTimer = null;
    function openModal(trigger = "button") {
      if (!modal) {
        modal = document.createElement("div");
        modal.className = "nav-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", L.searchBtn);
        modal.innerHTML = `<div class="nav-panel"><div class="nav-search-bar"><input type="text" placeholder="${esc(L.searchPh)}" aria-label="${esc(L.searchBtn)}"><button type="button" class="btn" data-close="1">${esc(L.close)} <kbd>Esc</kbd></button></div><div class="nav-body"></div></div>`;
        document.body.appendChild(modal);
        modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-close]")) closeModal(); });
        const inp = $("input", modal);
        inp.addEventListener("input", () => {
          renderList(inp.value);
          clearTimeout(searchTimer);
          const q = inp.value.trim();
          if (q.length >= 2) {
            searchTimer = setTimeout(() => {
              if (window.trackEvent) window.trackEvent("search_query", { search_term: q.slice(0, 60), results_count: visibleLinks.length });
            }, 500);
          }
        });
        inp.addEventListener("keydown", e => {
          if (e.key === "ArrowDown") { e.preventDefault(); moveSel(1); }
          else if (e.key === "ArrowUp") { e.preventDefault(); moveSel(-1); }
          else if (e.key === "Enter" && visibleLinks[activeIdx]) { e.preventDefault(); visibleLinks[activeIdx].click(); }
        });
      }
      modal.hidden = false;
      const inp = $("input", modal);
      inp.value = "";
      renderList("");
      if (window.trackEvent) window.trackEvent("search_open", { trigger });
      setTimeout(() => inp.focus(), 10);
    }
    function closeModal() { if (modal) modal.hidden = true; }
    function moveSel(d) {
      if (!visibleLinks.length) return;
      activeIdx = (activeIdx + d + visibleLinks.length) % visibleLinks.length;
      visibleLinks.forEach((a, j) => a.classList.toggle("act", j === activeIdx));
      visibleLinks[activeIdx].scrollIntoView({ block: "nearest" });
    }
    function renderList(q) {
      const needle = q.trim().toLowerCase();
      const groups = [["1", L.trk1], ["2", L.trk2], ["3", L.trk3], ["4", L.trk4], ["q", L.trkQ]];
      let html = "";
      groups.forEach(([gid, gtitle]) => {
        const list = CATALOG.filter(it => it.g === gid && (!needle ||
          `${it.n} ${it.s} ${it.en[0]} ${it.en[1]} ${it.th[0]} ${it.th[1]} ${it.kw}`.toLowerCase().includes(needle)));
        if (!list.length) return;
        const readable = list.filter(it => !it.noRead);
        const doneCnt = readable.filter(it => store.get("read:" + it.s, false)).length;
        html += `<div class="nav-sec-h"><span>${esc(gtitle)}</span><span>${gid !== "q" && readable.length ? `${doneCnt}/${readable.length}` : ""}</span></div><div class="nav-grid">` +
          list.map(it => {
            const [t, b] = TH ? it.th : it.en;
            const isDone = store.get("read:" + it.s, false), isCur = it.s === slug;
            return `<a class="nav-item${isDone ? " done" : ""}${isCur ? " cur" : ""}" href="${hrefFor(it.s)}"><span class="ni-top"><span>${esc(it.n)}</span><span class="ni-st">${isDone ? "✓" : ""}</span></span><span class="ni-t">${esc(t)}</span><span class="ni-b">${esc(b)}</span></a>`;
          }).join("") + `</div>`;
      });
      const body = $(".nav-body", modal);
      body.innerHTML = html || `<div class="nav-empty">${esc(L.searchEmpty)}</div>`;
      visibleLinks = $$(".nav-item", body);
      activeIdx = 0;
      if (visibleLinks[0] && needle) visibleLinks[0].classList.add("act");
    }
    sb.onclick = () => openModal("button");
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && modal && !modal.hidden) { e.preventDefault(); closeModal(); return; }
      const tag = (e.target && e.target.tagName) || "";
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); modal && !modal.hidden ? closeModal() : openModal("cmd_k"); }
      else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === "/") { e.preventDefault(); openModal("slash"); }
    });
  }

  const setH = () => document.documentElement.style.setProperty("--hdr-h", hdr.offsetHeight + "px");
  setH();
  if ("ResizeObserver" in window) new ResizeObserver(setH).observe(hdr); else addEventListener("resize", setH);
  const nav = $("nav.top", hdr), cur = nav && $("[aria-current=page]", nav);
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2);
})();
