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
  { s: "r001-why-rails", n: "r001", g: "3", en: ["Why Rails for APIs", "Who this track is for, what Rails gives you, who uses it"], th: ["ทำไมต้องใช้ Rails ทำ API", "บทเรียนนี้เหมาะกับใคร, Rails ให้อะไรบ้าง, และใครใช้ Rails ใน production"], kw: "rails ruby convention over configuration api json startup" },
  { s: "r002-install-ruby", n: "r002", g: "3", en: ["Install Ruby with a version manager", "rvm (as in the book) and mise/rbenv, checking the version, switching versions"], th: ["ติดตั้ง Ruby ด้วย version manager", "ใช้ rvm (ตามหนังสือ) หรือ mise/rbenv, เช็กเวอร์ชัน, และการสลับเวอร์ชัน Ruby"], kw: "rvm rbenv mise ruby version homebrew gpg" },
  { s: "r003-install-rails", n: "r003", g: "3", en: ["Install Rails and Node", "gem install rails, checking versions, nvm for Node, gemsets gotcha"], th: ["ติดตั้ง Rails และ Node", "gem install rails, เช็กเวอร์ชัน, nvm สำหรับ Node, และข้อควรระวังเรื่อง gemset"], kw: "gem install rails rubygems nvm nodejs gemset" },
  { s: "r004-editor-and-clients", n: "r004", g: "3", en: ["Editor and API clients", "VS Code, curl, Postman, Hoppscotch, Bruno"], th: ["Editor และ API client", "VS Code, curl, Postman, Hoppscotch และ Bruno"], kw: "vscode ruby lsp rubocop postman hoppscotch bruno curl" },
  { s: "r005-new-project", n: "r005", g: "3", en: ["Create a project with rails new", "rails new --api, --database, reading the generator output"], th: ["สร้างโปรเจกต์ด้วย rails new", "ใช้ rails new --api, --database และการอ่านผลลัพธ์จาก generator"], kw: "rails new api database postgresql sqlite skip" },
  { s: "r006-first-run", n: "r006", g: "3", en: ["Run it and see it respond", "bin/rails server, Puma, the /up health check, stopping the server"], th: ["รันเซิร์ฟเวอร์และทดสอบให้ตอบกลับ", "bin/rails server, Puma, health check ที่ /up และการหยุดเซิร์ฟเวอร์"], kw: "rails server puma port 3000 up health check localhost" },
  { s: "r007-root-folder", n: "r007", g: "3", en: ["The root folder", "Gemfile, Rakefile, bin, db, lib, log, public, storage, test, tmp, vendor"], th: ["โฟลเดอร์ root ของโปรเจกต์", "Gemfile, Rakefile, bin, db, lib, log, public, storage, test, tmp, vendor"], kw: "gemfile gemfile.lock rakefile bin lib log public storage tmp vendor" },
  { s: "r008-config-folder", n: "r008", g: "3", en: ["The config folder", "application.rb, environments, routes.rb, database.yml, initializers, credentials"], th: ["โฟลเดอร์ config", "application.rb, environments, routes.rb, database.yml, initializers, credentials"], kw: "config application.rb environments database.yml initializers routes puma.ru" },
  { s: "r009-app-folder", n: "r009", g: "3", en: ["The app folder", "models, controllers, jobs, mailers, channels and where to add your own folders"], th: ["โฟลเดอร์ app", "models, controllers, jobs, mailers, channels และตำแหน่งสำหรับเพิ่มโฟลเดอร์ของคุณเอง"], kw: "app models controllers jobs mailers channels concerns services" },
  { s: "r010-other-files", n: "r010", g: "3", en: ["Other files you will meet", "Procfile, .gitignore, .ruby-version, Dockerfile, .github, .rubocop.yml, README"], th: ["ไฟล์อื่นๆ ที่คุณจะได้เจอ", "Procfile, .gitignore, .ruby-version, Dockerfile, .github, .rubocop.yml, README"], kw: "gitignore ruby-version dockerfile rubocop github ci readme brakeman" },
  { s: "r011-api-only-mode", n: "r011", g: "3", en: ["API-only mode", "What ActionController::API keeps and drops, adding modules back"], th: ["โหมด API-only", "ActionController::API เก็บอะไรไว้ ตัดอะไรออก และการเพิ่ม module กลับมาเฉพาะที่ต้องใช้"], kw: "actioncontroller::api api_only cookies middleware" },
  { s: "r012-request-lifecycle", n: "r012", g: "3", en: ["One request, start to finish", "Client, Rack, router, controller, model, database, response"], th: ["หนึ่ง request ตั้งแต่ต้นจนจบ", "Client, Rack, router, controller, model, ฐานข้อมูล และ response"], kw: "request lifecycle rack router controller model middleware" },
  { s: "r013-project-tour", n: "r013", g: "3", en: ["Tour of a production project", "Which folders hold what in a real API codebase"], th: ["สำรวจโครงสร้างโปรเจกต์จริง", "โฟลเดอร์ไหนเก็บอะไรใน codebase ของ API ระดับ production"], kw: "folders tour api v1 admin client public services" },
  { s: "r014-boot-conventions", n: "r014", g: "3", en: ["Boot-time conventions", "UUID primary keys, error classes, small core extensions, frozen_string_literal"], th: ["ข้อตกลงที่ตั้งไว้ตอนบูต", "primary key แบบ UUID, class error, ส่วนขยายเล็กๆ ของ core และ frozen_string_literal"], kw: "uuid uuidv7 initializer app_error to_bool frozen_string_literal to_prepare" },
  { s: "r015-irb-and-scripts", n: "r015", g: "3", en: ["Running Ruby: irb, scripts, puts and comments", "irb, ruby file.rb, puts vs print vs p, comments"], th: ["รัน Ruby: irb, script, puts และ comment", "irb, ruby file.rb, puts vs print vs p, comment"], kw: "irb ruby puts print p comment pry" },
  { s: "r016-numbers", n: "r016", g: "3", en: ["Numbers", "Integer, Float, arithmetic, conversion, rounding, BigDecimal for money"], th: ["ตัวเลข (Numbers)", "Integer, Float, การคำนวณ, การแปลงชนิด, การปัดเศษ, BigDecimal สำหรับเงิน"], kw: "integer float bigdecimal round to_i to_f division modulo" },
  { s: "r017-strings", n: "r017", g: "3", en: ["Strings", "Quotes, interpolation, common methods, frozen strings, heredocs"], th: ["String", "เครื่องหมายคำพูด, interpolation, method ที่ใช้บ่อย, frozen string, heredoc"], kw: "string interpolation upcase gsub split freeze heredoc symbol" },
  { s: "r018-symbols-nil", n: "r018", g: "3", en: ["Symbols and nil", "Symbols vs strings, nil, truthiness, safe navigation"], th: ["Symbol และ nil", "Symbol vs String, nil, truthiness, safe navigation"], kw: "symbol nil truthy falsy safe navigation &. to_sym" },
  { s: "r019-arrays", n: "r019", g: "3", en: ["Arrays", "Create, index, add, remove, slice, useful methods"], th: ["Array", "สร้าง, อ้างอิง index, เพิ่ม, ลบ, slice และ method ที่ใช้บ่อย"], kw: "array push pop shift unshift first last slice include sort uniq compact flatten" },
  { s: "r020-hashes", n: "r020", g: "3", en: ["Hashes", "Key/value pairs, symbol keys, fetch, dig, merge, iteration"], th: ["Hash", "คู่ key/value, symbol key, fetch, dig, merge และการวนลูป"], kw: "hash key value fetch dig merge symbol keys each to_h json" },
  { s: "r021-conditionals", n: "r021", g: "3", en: ["if / else / elsif / unless", "Branches, boolean logic, comparison, ternary, modifiers"], th: ["if / else / elsif / unless", "เงื่อนไข, ตรรกะ boolean, การเปรียบเทียบ, ternary และ modifier"], kw: "if else elsif unless ternary and or not boolean comparison" },
  { s: "r022-case-when", n: "r022", g: "3", en: ["case / when", "case with values, ranges, classes and lambdas"], th: ["case / when", "ใช้ case กับค่าทั่วไป, range, class และ regex รวมถึง pattern matching"], kw: "case when then switch range === pattern matching" },
  { s: "r023-loops", n: "r023", g: "3", en: ["Loops", "for, while, until, each, times, upto, break and next"], th: ["ลูป (Loops)", "for, while, until, each, times, upto รวมถึง break และ next"], kw: "loop for while until each times upto break next redo" },
  { s: "r024-map-select", n: "r024", g: "3", en: ["map, select and friends", "Transforming and filtering collections: map, select, reject, find, reduce"], th: ["map, select และเพื่อนๆ", "แปลงและกรอง collection ด้วย map, select, reject, find และ reduce"], kw: "map select reject find reduce sum group_by enumerable each_with_object" },
  { s: "r025-methods", n: "r025", g: "3", en: ["Methods and return values", "def, arguments, defaults, keyword args, implicit vs explicit return"], th: ["Method และค่าที่ return", "def, argument, ค่า default, keyword argument, implicit และ explicit return"], kw: "def method argument keyword default return implicit explicit splat" },
  { s: "r026-blocks", n: "r026", g: "3", en: ["Blocks, procs and yield", "do/end vs braces, yield, block_given?, procs and lambdas"], th: ["Block, Proc และ yield", "do/end เทียบกับปีกกา, yield, block_given?, Proc และ lambda"], kw: "block yield proc lambda do end closure block_given" },
  { s: "r027-classes-objects", n: "r027", g: "3", en: ["Classes and objects", "class, initialize, instance variables, attr_accessor, self"], th: ["Class และ Object", "class, initialize, instance variable, attr_accessor, self"], kw: "class object initialize instance variable attr_accessor attr_reader self new" },
  { s: "r028-inheritance", n: "r028", g: "3", en: ["Subclasses and inheritance", "Inheritance, super, method overriding, the ancestors chain"], th: ["Subclass และการสืบทอด (Inheritance)", "Inheritance, super, การ override method และสายโซ่ ancestors"], kw: "inheritance subclass super override ancestors superclass" },
  { s: "r029-modules", n: "r029", g: "3", en: ["Modules and mixins", "include, extend, namespaces, Comparable/Enumerable, Rails concerns"], th: ["Module และ Mixin", "include, extend, namespace, Comparable/Enumerable และ Rails concern"], kw: "module include extend namespace mixin concern comparable enumerable" },
  { s: "r030-open-classes", n: "r030", g: "3", en: ["Opening built-in classes", "Reopening String, monkey patching, refinements, core extensions"], th: ["การเปิดคลาสที่มีอยู่แล้วใน Ruby", "เปิดคลาส String ใหม่, monkey patching, refinements และ core extensions"], kw: "monkey patch reopen string core extension refinement active_support" },
  { s: "r031-modern-ruby", n: "r031", g: "3", en: ["Modern Ruby you will see in Rails 8", "Pattern matching, endless methods, Data, numbered/it block params, Set"], th: ["Ruby ยุคใหม่ที่จะเจอใน Rails 8", "Pattern matching, endless methods, Data, it block param และ Set"], kw: "ruby 3 ruby 4 pattern matching data define it parameter endless method set ractor yjit zjit" },
  { s: "r032-commands-daily", n: "r032", g: "3", en: ["Daily Rails commands", "server, console, generate, destroy"], th: ["คำสั่ง Rails ที่ใช้ทุกวัน", "server, console, generate, destroy"], kw: "rails server console generate destroy sandbox bin/rails" },
  { s: "r033-commands-more", n: "r033", g: "3", en: ["More Rails commands", "routes, test, runner, credentials, a cheat sheet"], th: ["คำสั่ง Rails เพิ่มเติม", "routes, test, runner, credentials และ cheat sheet"], kw: "rails routes test runner credentials about stats notes" },
  { s: "r034-static-endpoint", n: "r034", g: "3", en: ["Your first static API endpoint", "A route, a controller, an action that renders JSON"], th: ["API endpoint แบบ static ตัวแรกของคุณ", "route, controller และ action ที่ render JSON"], kw: "route controller action render json get root static" },
  { s: "r035-routes-basics", n: "r035", g: "3", en: ["How routes map to controllers", "routes.rb, verbs, to:, root, and rails routes"], th: ["Route แมปไปหา controller ยังไง", "routes.rb, verb, to:, root และ rails routes"], kw: "routes.rb get post to controller action root rails routes" },
  { s: "r036-curl", n: "r036", g: "3", en: ["Calling the API with curl", "GET, headers, JSON body, status codes, verbose"], th: ["การเรียก API ด้วย curl", "GET, header, JSON body, status code และ verbose"], kw: "curl -X -H -d -i -v json header status" },
  { s: "r037-cors", n: "r037", g: "3", en: ["CORS and Hoppscotch", "Why browsers block cross-origin calls and how rack-cors fixes it"], th: ["CORS และ Hoppscotch", "ทำไมเบราว์เซอร์ถึงบล็อก cross-origin request และแก้ด้วย rack-cors อย่างไร"], kw: "cors rack-cors origin preflight options hoppscotch access-control" },
  { s: "r038-http-verbs", n: "r038", g: "3", en: ["POST, PUT, PATCH and DELETE", "Handling every verb, request bodies, params"], th: ["POST, PUT, PATCH และ DELETE", "การรับมือกับทุก HTTP verb, request body และ params"], kw: "post put patch delete verb request body params json" },
  { s: "r039-params", n: "r039", g: "3", en: ["Params and strong parameters", "params, require, permit, nested params, unpermitted parameters"], th: ["Params และ Strong Parameters", "params, require, permit, nested params และ unpermitted parameters"], kw: "params require permit strong parameters expect unpermitted nested" },
  { s: "r040-render-json", n: "r040", g: "3", en: ["Rendering JSON and status codes", "render json:, head, status symbols, the codes we use"], th: ["การ Render JSON และ Status Code", "render json:, head, status symbol และ status code ที่เราใช้"], kw: "render json head status 200 201 204 400 401 403 404 422" },
  { s: "r041-activerecord", n: "r041", g: "3", en: ["What ActiveRecord is", "ORM, models mapped to tables, rows as objects, Rails database support"], th: ["ActiveRecord คืออะไร", "ORM, การจับคู่ model กับตาราง, แถวในรูป object และการรองรับฐานข้อมูลของ Rails"], kw: "activerecord orm model table row postgresql sqlite database.yml" },
  { s: "r042-table-design", n: "r042", g: "3", en: ["Designing tables and models", "Entities, columns, types, naming rules, primary keys"], th: ["ออกแบบตารางและ model", "Entity, คอลัมน์, ชนิดข้อมูล, กฎการตั้งชื่อ และ primary key"], kw: "table design column types string text integer boolean datetime decimal uuid naming" },
  { s: "r043-code-first-migration", n: "r043", g: "3", en: ["Code-first migration", "rails g model, reading the migration, db:migrate, schema.rb"], th: ["Code-first migration", "rails g model, การอ่านไฟล์ migration, db:migrate และ schema.rb"], kw: "generate model migration db:migrate schema.rb create_table timestamps" },
  { s: "r044-changing-schema", n: "r044", g: "3", en: ["Changing the structure later", "add_column, remove_column, rename_column, change_column, null constraints"], th: ["เปลี่ยนโครงสร้างตารางภายหลัง", "add_column, remove_column, rename_column, change_column และ null constraint"], kw: "add_column remove_column rename_column change_column migration change null default" },
  { s: "r045-migrate-rollback", n: "r045", g: "3", en: ["Migrate, roll back and reset", "db:migrate, rollback STEP, VERSION, status, db:reset and seed"], th: ["Migrate, rollback และ reset", "db:migrate, rollback STEP, VERSION, status, db:reset และ seed"], kw: "db:rollback step version db:migrate:status db:reset db:drop db:setup" },
  { s: "r046-create-table-details", n: "r046", g: "3", en: ["create_table in detail", "references, foreign keys, defaults, UUID ids, timestamps"], th: ["เจาะลึก create_table", "references, foreign key, default, UUID id, timestamps"], kw: "create_table references foreign_key uuid timestamps default null" },
  { s: "r047-indexes", n: "r047", g: "3", en: ["Indexes and unique constraints", "add_index, unique, multi-column order, pairing with validations"], th: ["Index และ unique constraint", "add_index, unique, ลำดับหลาย column, ใช้คู่กับ validation"], kw: "index unique add_index composite validates uniqueness" },
  { s: "r048-soft-delete-indexes", n: "r048", g: "3", en: ["Partial indexes for soft delete", "deleted_at columns and partial unique indexes, big tables"], th: ["Partial index สำหรับ soft delete", "column deleted_at กับ partial unique index และตารางขนาดใหญ่"], kw: "soft delete deleted_at partial index where concurrently" },
  { s: "r049-migration-rules", n: "r049", g: "3", en: ["Migration rules we follow", "A checklist for safe migrations"], th: ["กฎการทำ migration ที่เรายึดถือ", "เช็กลิสต์สำหรับการเขียน migration อย่างปลอดภัย"], kw: "migration rules safe strong_migrations reversible data migration" },
  { s: "r050-console-data", n: "r050", g: "3", en: ["Writing data in the Rails console", "new/save, create, update, destroy, sandbox mode, reload"], th: ["การเขียนข้อมูลใน Rails console", "new/save, create, update, destroy, โหมด sandbox, reload"], kw: "rails console create save update destroy sandbox reload find" },
  { s: "r051-crud-new-project", n: "r051", g: "3", en: ["Starting the CRUD project", "New project, the User model and migration"], th: ["เริ่มต้นโปรเจกต์ CRUD", "สร้างโปรเจกต์ใหม่, User model และ migration"], kw: "new project users model migration project2 crud" },
  { s: "r052-rest-principles", n: "r052", g: "3", en: ["REST in one page", "Resources, verbs, paths, and the five standard actions"], th: ["REST ในหน้าเดียว", "resource, HTTP verb, path และ 5 action มาตรฐาน"], kw: "rest resource verb path index show create update destroy" },
  { s: "r053-generate-controller", n: "r053", g: "3", en: ["Generating a controller", "rails g controller users, routes, empty actions"], th: ["สร้าง Controller", "rails g controller users, การตั้งค่า route และ action เปล่า"], kw: "generate controller users routes actions" },
  { s: "r054-users-index", n: "r054", g: "3", en: ["GET /users (index)", "List all records as JSON"], th: ["GET /users (index)", "ดึงรายการทั้งหมดจากฐานข้อมูลเป็น JSON"], kw: "index user.all render json as_json" },
  { s: "r055-users-create", n: "r055", g: "3", en: ["POST /users (create)", "Create a record from a JSON body"], th: ["POST /users (create)", "สร้าง record ใหม่จาก JSON body"], kw: "create user.new params save render json status created" },
  { s: "r056-users-show", n: "r056", g: "3", en: ["GET /users/:id (show)", "Find one record by id from the path"], th: ["GET /users/:id (show)", "ดึงข้อมูล 1 record ด้วย id จาก URL path"], kw: "show find params id 404 record not found" },
  { s: "r057-users-update", n: "r057", g: "3", en: ["PUT/PATCH /users/:id (update)", "Update some attributes without overwriting the rest"], th: ["PUT/PATCH /users/:id (update)", "อัปเดตเฉพาะบาง attribute โดยไม่เผลอลบค่าอื่นทิ้ง"], kw: "update patch put find permit update attributes nil overwrite" },
  { s: "r058-users-destroy", n: "r058", g: "3", en: ["DELETE /users/:id (destroy)", "Delete a record, 204 vs 200, soft delete note"], th: ["DELETE /users/:id (destroy)", "ลบข้อมูล, 204 vs 200 และข้อควรรู้เรื่อง soft delete"], kw: "destroy delete head no_content 204 soft delete" },
  { s: "r059-scaffold", n: "r059", g: "3", en: ["rails g scaffold", "Generate model, migration, controller and routes at once"], th: ["rails g scaffold", "สร้าง model, migration, controller และ routes ครบจบในคำสั่งเดียว"], kw: "scaffold generate resources api test controller routes" },
  { s: "r060-scaffold-test", n: "r060", g: "3", en: ["Testing the scaffolded API", "Calling every scaffolded endpoint"], th: ["ทดสอบ API ที่สร้างจาก scaffold", "ลองยิงทุก endpoint ที่ scaffold สร้างให้"], kw: "scaffold test curl postman endpoints" },
  { s: "r061-resourceful-routing", n: "r061", g: "3", en: ["Resourceful routing", "resources, only/except, namespaces"], th: ["Resourceful routing", "resources, only/except และ namespace"], kw: "resources only except namespace scope routes" },
  { s: "r062-member-routes", n: "r062", g: "3", en: ["Member, collection and nested routes", "State changes as member routes, non-resource routes"], th: ["Member, collection และ nested routes", "การเปลี่ยนสถานะด้วย member route และ non-resource route"], kw: "member collection nested shallow routes post activate" },
  { s: "r063-reading-routes", n: "r063", g: "3", en: ["Reading rails routes and named helpers", "Prefix, verb, path, helpers and the _path/_url difference"], th: ["การอ่าน rails routes และ named helpers", "Prefix, verb, path, helpers และความต่างระหว่าง _path กับ _url"], kw: "rails routes named helper path url prefix grep" },
  { s: "r064-relationship-project", n: "r064", g: "3", en: ["Project 3: books and authors", "Designing the related tables"], th: ["โปรเจกต์ 3: หนังสือและผู้เขียน", "ออกแบบตารางที่มีความสัมพันธ์กัน"], kw: "relationships project3 database design foreign key one to many" },
  { s: "r065-defining-relationships", n: "r065", g: "3", en: ["belongs_to and has_many", "Defining relationships in models and migrations"], th: ["belongs_to และ has_many", "กำหนดความสัมพันธ์ใน model และ migration"], kw: "belongs_to has_many foreign key references association" },
  { s: "r066-relationship-apis", n: "r066", g: "3", en: ["APIs over related records", "Nested routes, creating children, including parents in JSON"], th: ["API สำหรับ record ที่เกี่ยวข้องกัน", "Nested route, การสร้างลูก และการแนบข้อมูลที่เกี่ยวข้องใน JSON"], kw: "nested resources include as_json only except relationship api" },
  { s: "r067-has-many-through", n: "r067", g: "3", en: ["has_one and has_many :through", "Many-to-many and one-to-one relations"], th: ["has_one และ has_many :through", "ความสัมพันธ์แบบ many-to-many และ one-to-one"], kw: "has_one has_many through join table many to many habtm" },
  { s: "r068-associations-in-practice", n: "r068", g: "3", en: ["Associations we use in production", "dependent, counter caches, optional, touch"], th: ["Association ที่เราใช้จริงบน production", "dependent, counter cache, optional, touch"], kw: "dependent counter_cache touch optional inverse_of association options" },
  { s: "r069-validation-basics", n: "r069", g: "3", en: ["Validations: why and how", "valid?, errors, save vs save!, presence"], th: ["Validations: ทำไมต้องมีและใช้ยังไง", "valid?, errors, save เทียบกับ save!, presence"], kw: "validates presence valid errors full_messages save! 422" },
  { s: "r070-inclusion-length", n: "r070", g: "3", en: ["Inclusion, length and numericality", "Built-in validators for common rules"], th: ["Inclusion, length และ numericality", "Built-in validators สำหรับกฎที่ใช้บ่อย"], kw: "validates inclusion length numericality format uniqueness exclusion in" },
  { s: "r071-custom-validations", n: "r071", g: "3", en: ["Custom validations", "validate methods, validators classes, conditional validations"], th: ["Custom validations", "เมธอด validate, คลาส validator และ conditional validations"], kw: "validate custom validator conditional if unless on context" },
  { s: "r072-validation-errors-api", n: "r072", g: "3", en: ["Returning validation errors from an API", "422 shape, error JSON, field-level messages"], th: ["การส่ง validation errors กลับจาก API", "โครงสร้าง 422, error JSON และข้อความระดับฟิลด์"], kw: "422 unprocessable entity errors json messages rails error format" },
  { s: "r073-find-where", n: "r073", g: "3", en: ["find, find_by and where", "Fetching rows by id and by condition"], th: ["find, find_by และ where", "ดึงแถวข้อมูลตาม id และตามเงื่อนไข"], kw: "find find_by where not or first last take exists" },
  { s: "r074-date-queries", n: "r074", g: "3", en: ["Querying by date and range", "Ranges, between, today, time zones"], th: ["การ query ตามวันที่และช่วงเวลา", "Range, between, วันนี้ และ time zone"], kw: "date range between created_at beginning_of_day time zone ago" },
  { s: "r075-scopes", n: "r075", g: "3", en: ["Scopes", "Named, chainable queries, scopes with arguments, default_scope warning"], th: ["Scope", "query แบบมีชื่อที่ต่อ chain ได้, scope ที่รับ argument และคำเตือนเรื่อง default_scope"], kw: "scope lambda chain default_scope class method" },
  { s: "r076-ordering", n: "r076", g: "3", en: ["Ordering and limiting", "order, reorder, limit, offset, random"], th: ["การเรียงลำดับและจำกัดจำนวน", "order, reorder, limit, offset และการเรียงอย่างเสถียร"], kw: "order asc desc limit offset reorder reverse_order nulls last" },
  { s: "r077-readonly-select", n: "r077", g: "3", en: ["Selecting fields and read-only records", "select, pluck, ids, readonly"], th: ["การเลือกคอลัมน์และ record แบบอ่านอย่างเดียว", "select, pluck, ids และ readonly"], kw: "select pluck ids readonly distinct performance" },
  { s: "r078-joins-includes", n: "r078", g: "3", en: ["Joins, includes and the N+1 problem", "joins, left_joins, includes, preload, eager_load, bullet"], th: ["joins, includes และปัญหา N+1", "joins, left_joins, includes, preload, eager_load, bullet"], kw: "joins includes preload eager_load n+1 bullet left_joins" },
  { s: "r079-calculations", n: "r079", g: "3", en: ["Counting and calculating", "count, sum, average, group, having"], th: ["การนับและคำนวณข้อมูล", "count, sum, average, group, having"], kw: "count sum average minimum maximum group having calculate" },
  { s: "r080-pagination", n: "r080", g: "3", en: ["Pagination", "Offset vs cursor pagination, pagy, total counts and headers"], th: ["Pagination", "Offset vs cursor pagination, pagy, total counts และ headers"], kw: "pagination pagy kaminari limit offset cursor link header page per_page" },
  { s: "r081-application-record", n: "r081", g: "3", en: ["ApplicationRecord and the shape of a model", "The base class for every model and a tour of a typical model"], th: ["ApplicationRecord และโครงสร้างของ Model", "คลาสแม่ของทุก model และพาทัวร์โครงสร้างของ model ทั่วไป"], kw: "applicationrecord base class model structure concern" },
  { s: "r082-json-shapes", n: "r082", g: "3", en: ["JSON shapes and serializers", "as_json, jbuilder, Active Model Serializers, alba"], th: ["รูปแบบ JSON และ Serializers", "as_json, jbuilder, Active Model Serializers, alba"], kw: "as_json serializer jbuilder alba blueprinter json shape to_json" },
  { s: "r083-class-vs-instance", n: "r083", g: "3", en: ["Class methods vs instance methods", "When a method belongs to the class or the record"], th: ["Class Methods กับ Instance Methods", "เมื่อไรเมธอดควรอยู่บนคลาส และเมื่อไรควรอยู่บน record"], kw: "class method instance method self extend self. model" },
  { s: "r084-callbacks-intro", n: "r084", g: "3", en: ["Model callbacks: the order", "Registering callbacks and the exact order they fire"], th: ["Model Callbacks: ลำดับการทำงาน", "การลงทะเบียน callback และลำดับที่มันทำงานอย่างแม่นยำ"], kw: "callbacks before_validation after_save after_commit order before_save" },
  { s: "r085-callbacks-practice", n: "r085", g: "3", en: ["Callbacks in practice", "before_validation, after_commit, custom callbacks, normalizing input"], th: ["การใช้ Callbacks ในงานจริง", "before_validation, after_commit, custom callbacks และการ normalize ข้อมูล"], kw: "before_validation after_commit define_model_callbacks normalizes email downcase" },
  { s: "r086-callbacks-halting", n: "r086", g: "3", en: ["Halting, skipping and rules of thumb", "throw :abort, update_columns, when not to use a callback"], th: ["การหยุด, การข้าม และหลักการเลือกใช้ Callback", "throw :abort, update_columns และเมื่อไรที่ไม่ควรใช้ callback"], kw: "throw abort skip callbacks update_columns update_all rules" },
  { s: "r087-enums", n: "r087", g: "3", en: ["Enums", "enum attributes, integer vs string columns, scopes and predicates"], th: ["Enums", "enum attribute, คอลัมน์ integer vs string, scopes และ predicates"], kw: "enum status scope predicate integer string validate" },
  { s: "r088-aasm-states-events", n: "r088", g: "3", en: ["State machines with AASM: states and events", "aasm gem, states, events, transitions"], th: ["State machines ด้วย AASM: states และ events", "aasm gem, states, events และ transitions"], kw: "aasm state machine states events transitions gem" },
  { s: "r089-aasm-callbacks-guards", n: "r089", g: "3", en: ["AASM callbacks, guards and persistence", "before/after callbacks, guards, whiny transitions, locks"], th: ["AASM callbacks, guards และ persistence", "before/after callbacks, guards, whiny transitions และ locks"], kw: "aasm callbacks guard after_commit whiny persistence lock" },
  { s: "r090-controller-hierarchy", n: "r090", g: "3", en: ["The controller class hierarchy", "ApplicationController, base controllers per audience"], th: ["ลำดับชั้นของ Controller", "ApplicationController และ base controller แยกตามกลุ่มผู้เรียก"], kw: "applicationcontroller hierarchy admin client public base controller api" },
  { s: "r091-controller-anatomy", n: "r091", g: "3", en: ["Anatomy of a resource controller", "One controller with all five actions, done properly"], th: ["โครงสร้างของ Resource Controller", "หนึ่ง controller ที่มีครบทุก action แบบเรียบร้อยและปลอดภัย"], kw: "resource controller anatomy actions set_ scoped lookup strong params" },
  { s: "r092-controller-filters", n: "r092", g: "3", en: ["Controller callbacks (filters)", "before_action, after_action, only/except"], th: ["Controller Callback (Filter)", "before_action, after_action และการใช้ only/except"], kw: "before_action only except filter chain callbacks order" },
  { s: "r093-auth-chain", n: "r093", g: "3", en: ["Authentication and permission chains", "Admin chain, permissions from routes, skipping per action"], th: ["สายโซ่การยืนยันตัวตนและสิทธิ์", "สายโซ่ฝั่ง Admin, ดึงสิทธิ์จาก route และการข้ามเฉพาะบาง action"], kw: "auth chain permissions skip_before_action check_permissions" },
  { s: "r094-around-after", n: "r094", g: "3", en: ["around_action and after_action", "Wrapping actions: timing, locale, transactions"], th: ["around_action และ after_action", "การครอบ action เพื่อจับเวลา ตั้งค่า locale และทำ transaction"], kw: "around_action after_action wrap transaction timing" },
  { s: "r095-layers", n: "r095", g: "3", en: ["Controllers, models or services?", "One feature in three layers"], th: ["Controller, Model หรือ Service?", "หนึ่งฟีเจอร์กับสามเลเยอร์"], kw: "architecture layers controller model service separation fat" },
  { s: "r096-services", n: "r096", g: "3", en: ["Service objects and jobs", "Why services, our service style, jobs for side effects"], th: ["Service Object และ Background Job", "ทำไมต้องใช้ service, สไตล์การเขียน service ของเรา และ job สำหรับ side effect"], kw: "service object plain ruby call result job side effects" },
  { s: "r097-rescue", n: "r097", g: "3", en: ["rescue: handling an error", "begin/rescue/ensure/retry, rescue modifiers"], th: ["rescue: การจัดการ error", "begin/rescue/ensure/retry และ rescue modifier"], kw: "rescue begin ensure retry else exception standarderror" },
  { s: "r098-raising-errors", n: "r098", g: "3", en: ["Raising errors", "raise, messages, bang methods, error hierarchy"], th: ["การ raise error", "raise, ข้อความ error, bang method และลำดับชั้นของ error"], kw: "raise exception message bang fail ensure hierarchy" },
  { s: "r099-custom-errors", n: "r099", g: "3", en: ["Custom error classes", "Domain errors with meaning and status"], th: ["สร้าง error class เอง", "Domain error ที่สื่อความหมายและผูกกับ HTTP status"], kw: "custom error class standarderror status code domain error" },
  { s: "r100-rescue-from", n: "r100", g: "3", en: ["Catching errors in the controller", "rescue_from, one place to turn errors into JSON"], th: ["การดักจับ error ใน controller", "rescue_from รวมจุดเดียวเพื่อแปลง error เป็น JSON"], kw: "rescue_from handler json error response controller" },
  { s: "r101-rails-errors", n: "r101", g: "3", en: ["Other errors worth rescuing", "RecordNotFound, RecordInvalid, ParameterMissing and friends"], th: ["Error อื่นๆ ที่ควร rescue", "RecordNotFound, RecordInvalid, ParameterMissing และผองเพื่อน"], kw: "recordnotfound recordinvalid parametermissing routing error 404 400 422" },
  { s: "r102-auth-options", n: "r102", g: "3", en: ["Choosing an authentication approach", "Devise, the Rails 8 generator, has_secure_password, JWT"], th: ["เลือกแนวทางการทำ Authentication", "Devise, Rails 8 generator, has_secure_password, JWT"], kw: "authentication devise has_secure_password rails 8 authentication generator jwt session token" },
  { s: "r103-user-model", n: "r103", g: "3", en: ["The User model with has_secure_password", "bcrypt, password digest, normalizing emails, validations"], th: ["Model User กับ has_secure_password", "bcrypt, password_digest, การ normalize อีเมล และ validation"], kw: "has_secure_password bcrypt password_digest email normalizes authenticate" },
  { s: "r104-jwt-explained", n: "r104", g: "3", en: ["JWT explained", "Header, payload, signature, expiry, what not to put inside"], th: ["เข้าใจ JWT แบบชัดๆ", "Header, payload, signature, วันหมดอายุ และสิ่งที่ไม่ควรใส่ข้างใน"], kw: "jwt json web token header payload signature hs256 exp claims" },
  { s: "r105-jwt-service", n: "r105", g: "3", en: ["A JWT service", "Encode and decode tokens with the jwt gem"], th: ["สร้าง JWT Service", "Encode และ decode token ด้วย gem jwt"], kw: "jwt gem encode decode token service expiry secret credentials" },
  { s: "r106-sign-up-api", n: "r106", g: "3", en: ["Sign up API", "POST /users creating an account"], th: ["API สมัครสมาชิก (Sign up)", "POST /users สำหรับสร้างบัญชีผู้ใช้ใหม่"], kw: "sign up registration create user api password confirmation" },
  { s: "r107-sign-in-api", n: "r107", g: "3", en: ["Sign in API", "POST /sessions issuing a token"], th: ["Sign in API", "POST /sessions สำหรับออก token"], kw: "sign in login sessions controller token authenticate_by timing" },
  { s: "r108-authenticate-requests", n: "r108", g: "3", en: ["Authenticating requests with the token", "Authorization header, current_user, before_action"], th: ["ยืนยันตัวตน request ด้วย token", "Authorization header, current_user และ before_action"], kw: "authorization bearer header current_user before_action authenticate request" },
  { s: "r109-profile-api", n: "r109", g: "3", en: ["Profile API", "GET/PATCH /me for the signed-in user"], th: ["Profile API", "GET/PATCH /me สำหรับ user ที่ sign in อยู่"], kw: "profile me current_user show update api" },
  { s: "r110-sign-out-api", n: "r110", g: "3", en: ["Sign out and revoking tokens", "Stateless tokens, denylist, jti, refresh tokens"], th: ["Sign out และการยกเลิก token", "Stateless tokens, denylist, jti และ refresh tokens"], kw: "sign out logout revoke denylist jti refresh token blocklist" },
  { s: "r111-jwt-errors", n: "r111", g: "3", en: ["Catching JWT and API errors", "401 for bad, missing and expired tokens"], th: ["ดักจับ JWT และ API errors", "คืน 401 สำหรับ token ที่ผิด หายไป หรือหมดอายุ"], kw: "jwt error expired decode error 401 unauthorized rescue_from" },
  { s: "r112-auth-rate-limit", n: "r112", g: "3", en: ["Rate limiting sign-in", "rate_limit in Rails 8, Rack::Attack, lockouts"], th: ["จำกัดอัตราการ sign-in (Rate Limiting)", "rate_limit ใน Rails 8, Rack::Attack และการล็อกบัญชี"], kw: "rate_limit rack attack throttle brute force lockout 429 login" },
  { s: "r113-email-providers", n: "r113", g: "3", en: ["Email providers and SMTP", "Mailgun (book), SES, Postmark, Resend, and local testing"], th: ["ผู้ให้บริการอีเมลและ SMTP", "Mailgun (ในหนังสือ), SES, Postmark, Resend และการทดสอบบนเครื่อง"], kw: "mailgun smtp ses postmark resend letter_opener api key" },
  { s: "r114-actionmailer-basics", n: "r114", g: "3", en: ["Action Mailer basics", "Mailer class, default from, a view, config.action_mailer"], th: ["พื้นฐาน Action Mailer", "คลาส Mailer, default from, view template และ config.action_mailer"], kw: "actionmailer mailer class default from view config delivery_method smtp" },
  { s: "r115-sending-email", n: "r115", g: "3", en: ["Sending an email", "deliver_now, deliver_later, from a controller or service"], th: ["การส่งอีเมล", "deliver_now, deliver_later และการสั่งส่งจาก controller หรือ service"], kw: "deliver_now deliver_later mailer params with welcome email send" },
  { s: "r116-mailer-previews-tests", n: "r116", g: "3", en: ["Mailer previews and tests", "Previews, assert_emails, ActionMailer::TestCase"], th: ["Preview และทดสอบ Mailer", "Previews, assert_emails และ ActionMailer::TestCase"], kw: "mailer preview test assert_emails deliveries test delivery_method" },
  { s: "r117-redis-install", n: "r117", g: "3", en: ["Installing Redis", "What Redis is, install on Mac/Ubuntu, redis-cli"], th: ["การติดตั้ง Redis", "Redis คืออะไร, ติดตั้งบน Mac/Ubuntu/Docker, ใช้งาน redis-cli"], kw: "redis install redis-cli brew apt server port 6379" },
  { s: "r118-configure-cache", n: "r118", g: "3", en: ["Configuring the Rails cache store", "redis_cache_store, solid_cache, memory_store, per environment"], th: ["การตั้งค่า Rails Cache Store", "redis_cache_store, solid_cache, memory_store และการตั้งค่าแยกตาม environment"], kw: "cache store redis_cache_store solid_cache memory_store dev caching toggle tmp caching-dev.txt" },
  { s: "r119-simple-cache-key", n: "r119", g: "3", en: ["Simple caching with keys", "Rails.cache.fetch, write, read, expires_in, delete"], th: ["การทำ Cache แบบง่ายด้วย Key", "Rails.cache.fetch, write, read, expires_in, delete"], kw: "rails.cache fetch write read expires_in delete key" },
  { s: "r120-caching-models", n: "r120", g: "3", en: ["Caching models and queries", "cache_key_with_version, touch, invalidation, low-level caching"], th: ["การ Cache Model และ Query", "cache_key_with_version, touch, invalidation และ low-level caching"], kw: "cache_key_with_version touch invalidate model cache updated_at stale" },
  { s: "r121-http-caching", n: "r121", g: "3", en: ["HTTP caching: ETag and Last-Modified", "stale?, fresh_when, conditional GET, 304"], th: ["HTTP Caching: ETag และ Last-Modified", "stale?, fresh_when, conditional GET และ 304 Not Modified"], kw: "etag last-modified stale? fresh_when 304 cache-control conditional get" },
  { s: "r122-activejob-basics", n: "r122", g: "3", en: ["Active Job basics", "Why background jobs, generating and enqueueing a job"], th: ["พื้นฐาน Active Job", "ทำไมต้องมี background job การสร้างและส่ง job เข้า queue"], kw: "activejob job perform_later perform_now queue generate" },
  { s: "r123-queue-backends", n: "r123", g: "3", en: ["Queue backends", "Solid Queue (Rails 8 default), Sidekiq, async, inline"], th: ["Queue backends", "Solid Queue (ค่าเริ่มต้นใน Rails 8), Sidekiq, async และ inline"], kw: "solid queue sidekiq good_job delayed_job queue adapter async inline redis" },
  { s: "r124-jobs-with-mailer", n: "r124", g: "3", en: ["Mailers in the background", "deliver_later and job-based email"], th: ["ส่งอีเมลใน background ด้วย Mailer", "ใช้ deliver_later และการส่งอีเมลผ่าน job"], kw: "deliver_later mailer job queue wait retry" },
  { s: "r125-job-retries", n: "r125", g: "3", en: ["Retries, errors and idempotency", "retry_on, discard_on, idempotent jobs, dead jobs"], th: ["การ Retry, จัดการ Error และ Idempotency", "retry_on, discard_on, การทำ job ให้ idempotent และ dead jobs"], kw: "retry_on discard_on idempotent job failure backoff dead" },
  { s: "r126-activestorage-setup", n: "r126", g: "3", en: ["Active Storage setup", "Install, tables, has_one_attached / has_many_attached"], th: ["ติดตั้ง Active Storage", "ติดตั้ง สร้างตาราง และใช้ has_one_attached / has_many_attached"], kw: "active storage install has_one_attached has_many_attached blob attachments" },
  { s: "r127-upload-image-api", n: "r127", g: "3", en: ["Upload image API", "Controller that accepts and returns an attachment URL"], th: ["API อัปโหลดรูปภาพ", "Controller ที่รับไฟล์อัปโหลดและส่งกลับ URL ของไฟล์แนบ"], kw: "upload image api attach params url_for rails_blob_url" },
  { s: "r128-multipart", n: "r128", g: "3", en: ["multipart/form-data", "How file uploads travel over HTTP; curl and Postman"], th: ["multipart/form-data", "ไฟล์อัปโหลดเดินทางผ่าน HTTP อย่างไร และวิธีส่งด้วย curl กับ Postman"], kw: "multipart form-data boundary curl -F postman file upload content-type" },
  { s: "r129-image-variants", n: "r129", g: "3", en: ["Resizing images with variants", "variant, ImageMagick/libvips, preprocessed variants"], th: ["ย่อรูปภาพด้วย variants", "variant, ImageMagick/libvips และ preprocessed variants"], kw: "variant resize libvips imagemagick image_processing representation preprocessed" },
  { s: "r130-file-validation", n: "r130", g: "3", en: ["Validating uploaded files", "Type, size and safe handling"], th: ["ตรวจสอบไฟล์ที่อัปโหลด", "ชนิดไฟล์ ขนาดไฟล์ และการจัดการอย่างปลอดภัย"], kw: "active storage validation content type size byte_size magic bytes svg" },
  { s: "r131-storage-config", n: "r131", g: "3", en: ["Storage services and config", "Disk, S3, per-environment services, direct uploads"], th: ["การตั้งค่า Storage Service", "Disk, S3, การเลือก service ตาม environment และ signed URL"], kw: "storage.yml s3 disk local amazon service direct upload cdn" },
  { s: "r132-test-basics", n: "r132", g: "3", en: ["Your first Rails test", "Minitest, rails test, assertions"], th: ["เขียน Test แรกใน Rails", "Minitest, rails test และ assertions"], kw: "minitest rails test assert assert_equal test directory first test" },
  { s: "r133-tdd", n: "r133", g: "3", en: ["Test-driven development", "Red, green, refactor on a small feature"], th: ["การพัฒนาแบบ Test-Driven (TDD)", "ลูป Red, Green, Refactor กับฟีเจอร์ขนาดเล็ก"], kw: "tdd red green refactor test first workflow" },
  { s: "r134-fixtures", n: "r134", g: "3", en: ["Fixtures", "YAML fixtures, labels, associations, ERB"], th: ["Fixtures", "YAML fixtures, labels, associations และ ERB"], kw: "fixtures yml labels association erb uuid test data factory" },
  { s: "r135-model-tests", n: "r135", g: "3", en: ["Testing models", "Validations, scopes, callbacks"], th: ["การทดสอบ Models", "Validations, scopes และ callbacks"], kw: "model test validation scope callback assert_not valid errors" },
  { s: "r136-integration-tests", n: "r136", g: "3", en: ["Integration tests for endpoints", "get/post, headers, JSON, assert_response"], th: ["Integration Tests สำหรับ Endpoints", "get/post, headers, JSON และ assert_response"], kw: "integration test post get headers json assert_response parsed response" },
  { s: "r137-test-helpers", n: "r137", g: "3", en: ["Test helpers and signing in", "AdminIntegrationTest, signing in without the real backend, client API tests"], th: ["Test helpers และการ sign in", "AdminIntegrationTest, การ sign in โดยไม่ต้องพึ่ง backend จริง และ client API tests"], kw: "test helper sign in stub integration test base class jwt client" },
  { s: "r138-parallel-tests", n: "r138", g: "3", en: ["Running tests and parallelizing", "Selecting tests, parallelize(workers:), CI"], th: ["การรัน test และการรันแบบ parallel", "การเลือก test มารัน, parallelize(workers:) และ CI"], kw: "parallelize workers rails test line ci github actions seed" },
  { s: "r139-test-checklist", n: "r139", g: "3", en: ["What to test for every endpoint", "A checklist you can reuse"], th: ["สิ่งที่ควร test สำหรับทุก endpoint", "Checklist ที่หยิบไปใช้ซ้ำได้กับทุก API endpoint"], kw: "checklist endpoint test 401 403 404 422 happy path" },
  { s: "r140-seed-data", n: "r140", g: "3", en: ["Seeding the database", "db/seeds.rb, Faker, idempotent seeds"], th: ["เติมข้อมูลเริ่มต้นในฐานข้อมูล (Seed Data)", "db/seeds.rb, Faker และการทำ idempotent seeds"], kw: "seed db:seed faker seeds.rb find_or_create_by idempotent bulk insert_all" },
  { s: "r141-ransack", n: "r141", g: "3", en: ["SQL search with Ransack", "Searching with query params using ransack"], th: ["ค้นหาด้วย SQL ผ่าน Ransack", "ค้นหาและเรียงลำดับจาก query params ด้วย gem ransack"], kw: "ransack search q cont eq matcher sort predicate allowlist" },
  { s: "r142-multi-column-search", n: "r142", g: "3", en: ["Searching several columns", "or-conditions, ransack combinators, pg_search"], th: ["ค้นหาพร้อมกันหลายคอลัมน์", "เงื่อนไข or, combinator ของ Ransack และ pg_search"], kw: "ransack or multiple columns name_or_email_cont pg_search tsvector ilike" },
  { s: "r143-elasticsearch", n: "r143", g: "3", en: ["Elasticsearch and Searchkick", "When SQL search is not enough"], th: ["Elasticsearch และ Searchkick", "เมื่อการค้นหาด้วย SQL ไม่เพียงพออีกต่อไป"], kw: "elasticsearch searchkick opensearch reindex fuzzy typesense meilisearch" },
  { s: "r144-credentials", n: "r144", g: "3", en: ["Rails credentials", "credentials.yml.enc, master.key, editing, reading"], th: ["Rails credentials", "credentials.yml.enc, master.key, การแก้ไข และการอ่านค่า"], kw: "credentials master.key credentials.yml.enc edit secret_key_base" },
  { s: "r145-credentials-per-env", n: "r145", g: "3", en: ["Credentials per environment", "development.yml.enc, production keys, CI"], th: ["Credentials แยกตาม environment", "development.yml.enc, คีย์ของ production และ CI"], kw: "credentials per environment production.yml.enc rails_master_key ci --environment" },
  { s: "r146-env-vars", n: "r146", g: "3", en: ["Environment variables and settings", "ENV.fetch, dotenv, config_for, what goes where"], th: ["Environment variables และการตั้งค่า", "ENV.fetch, dotenv, config_for และควรเก็บอะไรไว้ที่ไหน"], kw: "env fetch dotenv config_for settings environment variables twelve factor" },
  { s: "r147-server-prep", n: "r147", g: "3", en: ["Preparing the Ubuntu server", "Updating, packages, firewall - then continue in the Server track"], th: ["เตรียม Ubuntu server", "อัปเดตแพ็กเกจ ตั้งค่า firewall — แล้วไปต่อที่ track Server"], kw: "ubuntu server prepare apt update ufw ssh" },
  { s: "r148-deploy-user", n: "r148", g: "3", en: ["A deploy user", "Adding a non-root user with SSH keys"], th: ["สร้าง user สำหรับ deploy", "เพิ่ม user ที่ไม่ใช่ root พร้อมตั้งค่า SSH key"], kw: "adduser sudo ssh authorized_keys deploy user" },
  { s: "r149-install-rails-nginx", n: "r149", g: "3", en: ["Installing Ruby, Rails and Nginx on the server", "rvm/mise, bundler, Nginx and Passenger packages, PostgreSQL"], th: ["ติดตั้ง Ruby, Rails และ Nginx บน server", "mise/rvm, bundler, แพ็กเกจ Nginx และ Passenger, PostgreSQL"], kw: "install ruby server nginx passenger postgresql bundler" },
  { s: "r150-deploying-code", n: "r150", g: "3", en: ["Deploying the code", "git clone, bundle, migrate, credentials, a deploy script"], th: ["Deploy โค้ดขึ้น server", "git clone, bundle, migrate, credentials และสคริปต์ deploy"], kw: "deploy git clone bundle install db:migrate credentials capistrano script releases" },
  { s: "r151-nginx-passenger", n: "r151", g: "3", en: ["Nginx and Passenger config", "server block, passenger_enabled, restarts"], th: ["ตั้งค่า Nginx และ Passenger", "server block, passenger_enabled และการรีสตาร์ตแอป"], kw: "nginx passenger config server block passenger_ruby restart tmp/restart.txt" },
  { s: "r152-ssl-config", n: "r152", g: "3", en: ["SSL with Let's Encrypt", "Certbot with Nginx and force_ssl"], th: ["ตั้งค่า SSL ด้วย Let's Encrypt", "ใช้ Certbot กับ Nginx พร้อมเปิด force_ssl ใน Rails 8"], kw: "ssl letsencrypt certbot force_ssl assume_ssl nginx redirect" },
  { s: "r153-docker", n: "r153", g: "3", en: ["Dockerfile for Rails", "The Rails 8 Dockerfile explained, building and running"], th: ["Dockerfile สำหรับ Rails", "อธิบาย Dockerfile ของ Rails 8 พร้อมวิธี build และรัน container"], kw: "docker dockerfile build run compose thruster multi-stage rails 8" },
  { s: "r154-kamal", n: "r154", g: "3", en: ["Deploying with Kamal", "Rails 8 default deploy tool: config/deploy.yml, kamal setup/deploy"], th: ["Deploy ด้วย Kamal", "เครื่องมือ deploy เริ่มต้นของ Rails 8: config/deploy.yml และ kamal setup/deploy"], kw: "kamal deploy.yml setup traefik kamal-proxy docker registry accessories rollback" },
  { s: "r155-api-versioning", n: "r155", g: "3", en: ["API versioning", "namespace api/v1, headers vs paths, deprecation"], th: ["การทำเวอร์ชันให้ API", "namespace api/v1, เทียบ header กับ path และวิธี deprecate"], kw: "api versioning v1 namespace deprecation sunset header routes" },
  { s: "r156-api-docs", n: "r156", g: "3", en: ["Documenting the API", "OpenAPI, rswag, Scalar/Swagger UI"], th: ["การเขียนเอกสาร API", "OpenAPI, rswag และ Scalar/Swagger UI"], kw: "openapi swagger rswag documentation scalar redoc api docs" },
  { s: "r157-throttling", n: "r157", g: "3", en: ["Throttling and abuse protection", "Rack::Attack, limits, blocklists"], th: ["การจำกัดอัตราและป้องกันการใช้งานเกินควร", "Rack::Attack, การตั้ง limit และ blocklist"], kw: "rack attack throttle blocklist 429 abuse ddos limit" },
  { s: "r158-health-checks", n: "r158", g: "3", en: ["Health checks and observability", "/up, readiness, logging, error tracking"], th: ["Health check และ observability", "/up, readiness, logging และ error tracking"], kw: "health check up readiness liveness logging tagged error tracking sentry lograge" },
  { s: "r159-launch-checklist", n: "r159", g: "3", en: ["Launch checklist", "What to verify before going to production"], th: ["เช็กลิสต์ก่อนขึ้น Production", "สิ่งที่ต้องตรวจสอบก่อนเปิดให้บริการจริง"], kw: "checklist production launch brakeman bundler-audit force_ssl credentials backups" },
  { s: "t01-touch-typing", n: "t01", g: "4", en: ["Touch Typing for Programmers", "10-finger home row, opposite-hand Shift, optional Ring reaches & 5 interactive drills"], th: ["คำอธิบาย", "แถวเหย้า F/J การกด Shift สลับมือ ปุ่มมุมบนใช้ก้อยหรือนางก็ได้ และแบบฝึก 5 ด่าน"], kw: "typing keyboard wpm qwerty fingers touch home row shift symbols คำอธิบาย" },
  { s: "t02-typing-trainer", n: "t02", g: "4", noRead: 1, en: ["Coding Typing Game", "Adaptive WPM trainer for JS, Python, C#, Go, Rust, Rails, Git, Bash & Linux"], th: ["ทดสอบ", "ฝึกพิมพ์ JS, Python, C#, Go, Rust, Rails, Git, Bash, Linux ปรับคำยากตามความคล่อง"], kw: "typing game wpm speed trainer javascript python csharp c# go golang rust git bash linux rails benchmark ทดสอบ" },
  { s: "t03-typing-progress", n: "t03", g: "4", noRead: 1, en: ["Typing Progress & Improvement", "Saved round history, +WPM improvement chart, per-stack stats & weak-key heatmap"], th: ["สถิติ", "บันทึกทุกรอบในเบราว์เซอร์ กราฟพัฒนาการ WPM แยกหมวดภาษา และแผนผังปุ่มที่กดพลาด"], kw: "typing progress stats wpm history chart heatmap localstorage improvement สถิติ" },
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
  if (!/^(0|1|2|s0|r\d|t0)/.test(slug) || slug === "index") return;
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
      else if (!typing && !document.body.hasAttribute("data-noslash") && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === "/") { e.preventDefault(); openModal("slash"); }
    });
  }

  const setH = () => document.documentElement.style.setProperty("--hdr-h", hdr.offsetHeight + "px");
  setH();
  if ("ResizeObserver" in window) new ResizeObserver(setH).observe(hdr); else addEventListener("resize", setH);
  const nav = $("nav.top", hdr), cur = nav && ($(".ldd summary", nav) || $("[aria-current=page]", nav));
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2);
  // grouped lesson dropdown: scroll current into view on open, close on outside click / Esc
  const dd = nav && $(".ldd", nav);
  if (dd) {
    dd.addEventListener("toggle", () => { if (dd.open) { const c = $("[aria-current=page]", dd), p = $(".ldd-panel", dd); if (c) p.scrollTop = c.offsetTop - p.clientHeight / 2; } });
    document.addEventListener("click", e => { if (dd.open && !dd.contains(e.target)) dd.open = false; });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && dd.open) { dd.open = false; $("summary", dd).focus(); } });
  }
})();
