// Homebrew TUI Coding Typing Game (t02-typing-trainer): game-first layout, live WPM, 5s pause reset, live keyboard heatmap & round history
(() => {
  const C = window.TypingCore;
  if (!C) return;

  // 180 single-line coding prompts (zero newlines, light on nested brackets)
  const BANK = {
    js: {
      keywords: [
        "const let async await return export default",
        "import from typeof instanceof Promise Object Array",
        "map filter reduce find some every includes",
        "try catch finally throw new Error console.error",
        "fetch headers status ok json text abort",
        "setTimeout clearTimeout requestAnimationFrame performance.now",
        "localStorage getItem setItem removeItem JSON.stringify",
        "addEventListener removeEventListener preventDefault stopPropagation",
        "querySelector querySelectorAll classList toggle dataset",
        "URLSearchParams encodeURIComponent decodeURIComponent crypto.randomUUID",
        "Object.keys Object.values Object.entries Object.assign",
        "Promise.all Promise.allSettled structuredClone Number.isFinite"
      ],
      oneliners: [
        "const response = await fetch(apiUrl);",
        "const activeUsers = users.filter(u => u.isActive);",
        "export default async function handleRequest(req, res)",
        "const token = req.headers.authorization || \"\";",
        "if (!response.ok) throw new Error(\"Request failed\");",
        "const ids = records.map(item => item.id);",
        "localStorage.setItem(\"theme\", preferredTheme);",
        "const port = Number(process.env.PORT) || 3000;",
        "const clean = rawInput.trim().toLowerCase();",
        "const controller = new AbortController();",
        "el.classList.toggle(\"is-open\", isExpanded);",
        "const total = prices.reduce((sum, n) => sum + n, 0);"
      ],
      power: [
        "const slug = title.trim().toLowerCase().replace(/\\s+/g, \"-\");",
        "const byId = new Map(items.map(x => [x.id, x]));",
        "const res = await fetch(url, { method: \"POST\", body: payload });",
        "const unique = Array.from(new Set(tags.filter(Boolean)));",
        "const delay = ms => new Promise(r => setTimeout(r, ms));",
        "const host = window.location.hostname || \"localhost\";",
        "const isExpired = Date.now() - session.issuedAt > ttlMs;",
        "const params = new URLSearchParams(window.location.search);",
        "export const formatUsd = cents => (cents / 100).toFixed(2);",
        "const safe = String(input ?? \"\").slice(0, 255);",
        "const settled = await Promise.allSettled(pendingJobs);",
        "const env = process.env.NODE_ENV ?? \"development\";"
      ]
    },
    git: {
      keywords: [
        "git status diff add commit push pull fetch",
        "git switch branch merge rebase cherry-pick restore",
        "git stash pop list apply drop show blame",
        "git log reflog reset revert tag remote clone",
        "HEAD origin main upstream --staged --oneline",
        "--amend --no-edit --force-with-lease --rebase --prune",
        "git bisect start bad good reset worktree",
        "git clean -fd --hard --soft --mixed --stat",
        "git config --global user.name user.email alias",
        "git fetch --all --tags --prune origin main",
        "git diff --cached --name-only --word-diff",
        "git shortlog -sn --no-merges HEAD~10..HEAD"
      ],
      oneliners: [
        "git switch -c feat/typing-trainer",
        "git log --oneline --graph --decorate -n 15",
        "git commit -m \"Add rate limit to login endpoint\"",
        "git commit --amend --no-edit",
        "git push --force-with-lease origin feat/auth",
        "git restore --staged config/routes.rb",
        "git rebase -i HEAD~4",
        "git stash push -m \"wip: refactor token service\"",
        "git diff --staged app/controllers/",
        "git pull --rebase origin main",
        "git branch -d feat/old-experiment",
        "git cherry-pick -x 3f0c5bf"
      ],
      power: [
        "git log -S \"authenticate_by\" --oneline -p",
        "git fetch origin --prune && git rebase origin/main",
        "git reset --soft HEAD~1 && git status -s",
        "git blame -L 40,65 app/models/user.rb",
        "git diff main...HEAD --stat",
        "git rev-parse --short HEAD",
        "git tag -a v1.4.2 -m \"Release v1.4.2\"",
        "git push origin --delete feat/legacy-modal",
        "git checkout -b hotfix/ssl-renew origin/main",
        "git log --author=\"SaKKo\" --since=\"2 weeks ago\" --oneline",
        "git ls-files --others --exclude-standard",
        "git config --global pull.rebase true"
      ]
    },
    bash: {
      keywords: [
        "echo printf read export unset env source alias",
        "grep sed awk cut sort uniq wc head tail",
        "xargs tr tee basename dirname realpath which",
        "if then else elif fi for in do done",
        "set -euo pipefail exit return shift local",
        "true false test && || 2>&1 /dev/null",
        "curl -fsSL -X POST -H -d -o --retry",
        "jq -r .status .data .items length keys",
        "date +%Y-%m-%d_%H-%M-%S sleep time watch",
        "history fc type command builtin shopt",
        "mktemp trap kill wait jobs bg fg",
        "sha256sum base64 openssl rand -hex 32"
      ],
      oneliners: [
        "#!/usr/bin/env bash",
        "set -euo pipefail",
        "export PATH=\"$HOME/.local/bin:$PATH\"",
        "grep -rn \"SECRET_KEY\" config/ app/",
        "cat access.log | cut -d' ' -f1 | sort | uniq -c",
        "curl -I -s https://example.com | head -n 5",
        "openssl rand -hex 32",
        "for f in *.log; do gzip \"$f\"; done",
        "echo \"Deploy finished at $(date -u)\"",
        "tail -n 100 -f log/production.log",
        "wc -l app/models/*.rb | sort -nr",
        "cp .env.example .env && chmod 600 .env"
      ],
      power: [
        "curl -fsSL https://api.example.com/health | jq -r .status",
        "grep -E \"50[0-4]\" /var/log/nginx/access.log | tail -n 20",
        "PORT=${PORT:-3000} RAILS_ENV=production bin/rails s",
        "find . -type f -name \"*.orig\" -print -delete",
        "sed -i.bak 's/http:/https:/g' config/deploy.yml",
        "command -v certbot >/dev/null 2>&1 || exit 1",
        "awk '{print $1, $9}' access.log | sort | uniq -c | head",
        "tar -czf backup_$(date +%F).tar.gz ./storage",
        "diff -u config/nginx.conf.old config/nginx.conf",
        "xargs -a urls.txt -n 1 -P 4 curl -fsSO",
        "export RAILS_MASTER_KEY=$(cat config/master.key)",
        "history | grep \"docker\" | tail -n 15"
      ]
    },
    linux: {
      keywords: [
        "sudo su passwd usermod adduser chown chmod",
        "systemctl status restart reload enable disable",
        "journalctl -u -f --since --no-pager dmesg",
        "ufw status allow deny enable reload ssh",
        "apt update upgrade install remove autoremove",
        "ls -la cd pwd mkdir rm cp mv ln -sf",
        "df -h du -sh free -m top htop ps aux",
        "ss -tulpn lsof netstat dig curl ping ip a",
        "nginx certbot --dry-run ssh-keygen ssh-copy-id",
        "/etc/nginx /var/log /var/www /home /srv /tmp",
        "crontab -e systemctl list-timers logrotate",
        "docker ps logs exec compose up -d --build"
      ],
      oneliners: [
        "sudo apt update && sudo apt upgrade -y",
        "sudo systemctl restart nginx",
        "sudo journalctl -u puma -f --lines 50",
        "chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys",
        "sudo ufw allow 443/tcp && sudo ufw status",
        "df -h && du -sh /var/log/*",
        "sudo nginx -t && sudo systemctl reload nginx",
        "sudo certbot renew --dry-run",
        "lsof -i :3000",
        "ssh-keygen -t ed25519 -C \"deploy@server\"",
        "sudo chown -R deploy:deploy /var/www/myapp",
        "docker compose up -d --build"
      ],
      power: [
        "sudo ss -tulpn | grep -E \":80|:443|:3000\"",
        "sudo find /var/log -type f -name \"*.gz\" -mtime +14 -delete",
        "sudo journalctl -u nginx --since \"1 hour ago\" --no-pager",
        "rsync -avz --delete ./public/ deploy@server:/var/www/html/",
        "dig +short TXT _acme-challenge.example.com",
        "ps aux --sort=-%mem | head -n 10",
        "sudo ln -sf /etc/nginx/sites-available/app /etc/nginx/sites-enabled/",
        "sudo tail -f /var/log/nginx/error.log",
        "openssl x509 -in fullchain.pem -noout -dates -subject",
        "sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile",
        "docker ps --format \"table {{.Names}}\\t{{.Status}}\"",
        "sudo systemctl list-timers --all | grep certbot"
      ]
    },
    rails: {
      keywords: [
        "bin/rails server console routes db:migrate test",
        "belongs_to has_many has_one through dependent",
        "validates presence uniqueness numericality format",
        "before_action after_commit around_action skip_before_action",
        "where find_by order limit pluck includes joins",
        "params expect permit require head render status",
        "ApplicationRecord ActionController::API ActiveJob",
        "has_secure_password authenticate_by generates_token_for",
        "transaction with_lock update! create! destroy!",
        "scope -> lambda freeze to_sym present? blank?",
        "Rails.logger Rails.application.credentials Rails.env",
        "assert_response assert_difference Minitest::Test"
      ],
      oneliners: [
        "bin/rails g migration AddRoleToUsers role:string",
        "bin/rails db:migrate && bin/rails db:migrate:status",
        "User.where(active: true).order(created_at: :desc)",
        "belongs_to :organization, optional: false",
        "validates :email, presence: true, uniqueness: true",
        "before_action :authenticate_user!, except: :index",
        "render json: { status: \"ok\" }, status: :ok",
        "const_ids = Account.active.pluck(:id)",
        "bin/rails console --sandbox",
        "bin/rails routes -g api_v1_users",
        "head :no_content",
        "Rails.logger.info \"Processed webhook #{event_id}\""
      ],
      power: [
        "user = User.authenticate_by(email: email, password: password)",
        "params.expect(user: [:name, :email, :display_role])",
        "scope :recent, -> { where(\"created_at >= ?\", 7.days.ago) }",
        "Order.includes(:line_items).where(status: :paid).limit(50)",
        "rescue_from ActiveRecord::RecordNotFound, with: :render_not_found",
        "rate_limit to: 10, within: 3.minutes, only: :create",
        "ActiveSupport::SecurityUtils.secure_compare(sig, expected)",
        "bin/rails credentials:edit --environment production",
        "account.with_lock { account.decrement!(:balance, amount) }",
        "after_commit :enqueue_welcome_email, on: :create",
        "bin/rails test test/integration/sessions_test.rb",
        "has_many :sessions, dependent: :destroy"
      ]
    }
  };

  const T = TH ? {
    topicLbl: "[STACK]",
    tierLbl: "[TIER]",
    roundLbl: "[LEN]",
    endless: "inf",
    promptsUnit: "ln",
    strictOn: "mode:strict",
    strictOff: "mode:flow",
    hintOn: "hint:on",
    hintOff: "hint:off",
    kbOn: "live_kb:on",
    kbOff: "live_kb:off",
    soundOn: "sfx:on",
    soundOff: "sfx:off",
    fxOn: "fx:on",
    fxOff: "fx:off",
    fsEnter: "[⛶ fullscreen]",
    fsExit: "[✕ exit_fs]",
    accTitle: "ACC",
    comboTitle: "STREAK",
    idleReady: "IDLE_TTL :: 5.0s (เริ่มพิมพ์เพื่อจับ WPM สด)",
    idleCountdown: "IDLE_TTL :: {s}s",
    idleResetMsg: "[TIMEOUT >5.0s] รีเซ็ต WPM & STREAK = 0 (พิมพ์ต่อได้ทันที)",
    nextUp: "NEXT >",
    roundSaved: "[SAVED] บันทึกรอบนี้ลง localStorage แล้ว",
    nextRoundBtn: "[ENTER] เริ่มรอบใหม่ ▶",
    viewProgressBtn: "เปิดกราฟ t03 ▶",
    vsBaseline: "DELTA vs BASELINE:",
    firstBaseline: "บันทึกค่าตั้งต้นรอบแรกแล้ว"
  } : {
    topicLbl: "[STACK]",
    tierLbl: "[TIER]",
    roundLbl: "[LEN]",
    endless: "inf",
    promptsUnit: "ln",
    strictOn: "mode:strict",
    strictOff: "mode:flow",
    hintOn: "hint:on",
    hintOff: "hint:off",
    kbOn: "live_kb:on",
    kbOff: "live_kb:off",
    soundOn: "sfx:on",
    soundOff: "sfx:off",
    fxOn: "fx:on",
    fxOff: "fx:off",
    fsEnter: "[⛶ fullscreen]",
    fsExit: "[✕ exit_fs]",
    accTitle: "ACC",
    comboTitle: "STREAK",
    idleReady: "IDLE_TTL :: 5.0s (type to start live WPM)",
    idleCountdown: "IDLE_TTL :: {s}s",
    idleResetMsg: "[TIMEOUT >5.0s] WPM & STREAK reset to 0 — press next key to resume",
    nextUp: "NEXT >",
    roundSaved: "[SAVED] Round written to localStorage",
    nextRoundBtn: "[ENTER] Next Round ▶",
    viewProgressBtn: "Open t03 Telemetry ▶",
    vsBaseline: "DELTA vs BASELINE:",
    firstBaseline: "Initial baseline logged"
  };

  const root = $("#tg-app");
  if (!root) return;

  const arena = $("#tg-arena", root);
  const canvas = $("#tg-canvas", root);
  const sweepEl = $("#tg-sweep", root);
  const topicBar = $("#tg-topics", root);
  const tierBar = $("#tg-tiers", root);
  const lenBar = $("#tg-lens", root);
  const inp = $("#tg-input", root);
  const charsEl = $("#tg-chars", root);
  const topicBadge = $("#tg-cur-topic", root);
  const nextPreview = $("#tg-next", root);

  const wpmVal = $("#tg-wpm", root);
  const wpmSub = $("#tg-wpm-sub", root);
  const accVal = $("#tg-acc", root);
  const accSub = $("#tg-acc-sub", root);
  const comboCard = $("#tg-combo-card", root);
  const comboVal = $("#tg-combo", root);
  const comboSub = $("#tg-combo-sub", root);
  const progVal = $("#tg-prog", root);
  const progSub = $("#tg-prog-sub", root);

  const benchBadge = $("#tg-bench-badge", root);
  const benchZone = $("#tg-bench-zone", root);
  const benchFill = $("#tg-bench-fill", root);
  const benchMinLbl = $("#tg-bench-min", root);
  const benchAvgLbl = $("#tg-bench-avg", root);
  const benchMaxLbl = $("#tg-bench-max", root);

  const idleWrap = $("#tg-idle-wrap", root);
  const idleTxt = $("#tg-idle-txt", root);
  const idleBar = $("#tg-idle-bar", root);
  const statusDot = $("#tg-dot", root);

  const hintEl = $("#tg-hint", root);
  const sparkSvg = $("#tg-spark", root);
  const kbDrawer = $("#tg-kb-drawer", root);
  const kbHost = $("#tg-kb", root);
  const handsHost = $("#tg-hands", root);
  const roundCard = $("#tg-round-card", root);

  const btnStrict = $("#tg-btn-strict", root);
  const btnHint = $("#tg-btn-hint", root);
  const btnKb = $("#tg-btn-kb", root);
  const btnSound = $("#tg-btn-sound", root);
  const btnFx = $("#tg-btn-fx", root);
  const btnRestart = $("#tg-btn-restart", root);
  const btnSaveNow = $("#tg-btn-savenow", root);
  const btnFs = $("#tg-btn-fs", root);
  const btnWpmInfo = $("#tg-btn-wpminfo", root);
  const btnWpmInfo2 = $("#tg-wpm-q", root);
  const wpmModal = $("#tg-wpm-modal", root);
  const wpmModalClose = $("#tg-wpm-close", root);

  // Below-game Keyboard Heatmap + Saved Round History & Data Controls on t02
  const heatKb = $("#tg-heat-kb", root);
  const heatSummary = $("#tg-heat-summary", root);
  const histBody = $("#tg-hist-tbody", root);
  const histWrap = $("#tg-hist-wrap", root);
  const histEmpty = $("#tg-hist-empty", root);
  const btnExport = $("#tg-export", root);
  const btnImport = $("#tg-import", root);
  const fileImport = $("#tg-import-file", root);
  const btnClear = $("#tg-clear", root);
  const statusMsg = $("#tg-status-msg", root);

  let prefs = C.Prefs.get();

  C.renderKeyboard(kbHost, { compact: true });
  C.renderHands(handsHost);
  C.renderKeyboard(heatKb, { compact: true });

  function refreshBottomTelemetry() {
    C.updateHeatmap(heatKb, heatSummary);
    C.renderHistoryRows(C.Telemetry.getRounds(), histBody, histWrap, histEmpty);
  }

  C.bindDataControls({
    exportBtn: btnExport,
    importBtn: btnImport,
    fileInput: fileImport,
    clearBtn: btnClear,
    statusEl: statusMsg,
    onChanged: refreshBottomTelemetry
  });

  // ---------- Particle FX Engine ----------
  const ctx2d = canvas ? canvas.getContext("2d") : null;
  let particles = [];
  function resizeCanvas() {
    if (!canvas || !arena) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(arena.clientWidth * dpr);
    canvas.height = Math.floor(arena.clientHeight * dpr);
    if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  addEventListener("resize", () => { resizeCanvas(); syncPromptDOM(false); });

  function spawnSparks(x, y, color, count = 6) {
    if (!prefs.fx || !ctx2d) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 3.2;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.7,
        life: 1,
        decay: 0.036 + Math.random() * 0.03,
        size: 2,
        color
      });
    }
  }

  function stepParticles() {
    if (ctx2d && particles.length) {
      ctx2d.clearRect(0, 0, arena.clientWidth, arena.clientHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.life -= p.decay;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx2d.globalAlpha = p.life;
        ctx2d.fillStyle = p.color;
        ctx2d.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx2d.globalAlpha = 1;
    } else if (ctx2d) {
      ctx2d.clearRect(0, 0, arena.clientWidth, arena.clientHeight);
    }
    requestAnimationFrame(stepParticles);
  }
  requestAnimationFrame(stepParticles);

  // ---------- Game State ----------
  const IDLE_LIMIT_MS = 5000;
  let queue = [];
  let qIdx = 0;
  let typed = "";
  let roundFinished = false;

  let winStartAt = 0;
  let lastKeyAt = 0;
  let winCorrectChars = 0;
  let winRawKeystrokes = 0;
  let liveWpm = 0;
  let sparkHistory = [];

  let roundBankedMs = 0;
  let roundCorrectChars = 0;
  let roundTotalKeys = 0;
  let roundErrors = 0;
  let combo = 0;
  let maxCombo = 0;
  let idleResets = 0;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildQueue() {
    const tKey = prefs.topic;
    const tier = prefs.tier;
    const topics = tKey === "all" ? ["js", "git", "bash", "linux", "rails"] : [tKey];
    let pool = [];
    topics.forEach(tp => {
      const list = (BANK[tp] && BANK[tp][tier]) || [];
      list.forEach(text => pool.push({ topic: tp, text }));
    });
    pool = shuffle(pool);
    const needed = prefs.roundLen === 0 ? 60 : prefs.roundLen;
    while (pool.length < needed + 2) pool = pool.concat(shuffle(pool));
    return pool.slice(0, needed + 2);
  }

  function renderToolbar() {
    topicBar.innerHTML = `<span class="ty-tlbl">${esc(T.topicLbl)}</span>` +
      Object.keys(C.TOPICS).map(k => {
        const lbl = TH ? C.TOPICS[k].th : C.TOPICS[k].en;
        return `<button type="button" class="ty-chip${prefs.topic === k ? " on" : ""}" data-topic="${k}">${esc(lbl)}</button>`;
      }).join("");

    tierBar.innerHTML = `<span class="ty-tlbl">${esc(T.tierLbl)}</span>` +
      Object.keys(C.TIERS).map(k => {
        const lbl = TH ? C.TIERS[k].th : C.TIERS[k].en;
        return `<button type="button" class="ty-chip${prefs.tier === k ? " on" : ""}" data-tier="${k}">${esc(lbl)}</button>`;
      }).join("");

    const lens = [10, 20, 0];
    lenBar.innerHTML = `<span class="ty-tlbl">${esc(T.roundLbl)}</span>` +
      lens.map(n => {
        const lbl = n === 0 ? T.endless : `${n}${T.promptsUnit}`;
        return `<button type="button" class="ty-chip${prefs.roundLen === n ? " on" : ""}" data-len="${n}">${esc(lbl)}</button>`;
      }).join("");

    $$("[data-topic]", topicBar).forEach(b => b.onclick = () => {
      prefs = C.Prefs.set({ topic: b.dataset.topic });
      if (window.trackEvent) window.trackEvent("typing_filter_change", { filter_type: "topic", value: prefs.topic });
      startNewRound();
      inp.focus({ preventScroll: true });
    });
    $$("[data-tier]", tierBar).forEach(b => b.onclick = () => {
      prefs = C.Prefs.set({ tier: b.dataset.tier });
      if (window.trackEvent) window.trackEvent("typing_filter_change", { filter_type: "tier", value: prefs.tier });
      startNewRound();
      inp.focus({ preventScroll: true });
    });
    $$("[data-len]", lenBar).forEach(b => b.onclick = () => {
      prefs = C.Prefs.set({ roundLen: +b.dataset.len });
      if (window.trackEvent) window.trackEvent("typing_filter_change", { filter_type: "round_len", value: String(prefs.roundLen) });
      startNewRound();
      inp.focus({ preventScroll: true });
    });

    syncToggleButtons();
  }

  function syncToggleButtons() {
    btnStrict.textContent = prefs.strict ? T.strictOn : T.strictOff;
    btnStrict.classList.toggle("on", prefs.strict);

    btnHint.textContent = prefs.hint ? T.hintOn : T.hintOff;
    btnHint.classList.toggle("on", prefs.hint);

    btnKb.textContent = prefs.liveKb ? T.kbOn : T.kbOff;
    btnKb.classList.toggle("on", prefs.liveKb);
    kbDrawer.hidden = !prefs.liveKb;

    btnSound.textContent = prefs.sound ? T.soundOn : T.soundOff;
    btnSound.classList.toggle("on", prefs.sound);

    btnFx.textContent = prefs.fx ? T.fxOn : T.fxOff;
    btnFx.classList.toggle("on", prefs.fx);
    arena.classList.toggle("fx-on", prefs.fx);
  }

  btnStrict.onclick = () => { prefs = C.Prefs.set({ strict: !prefs.strict }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "strict", enabled: prefs.strict }); syncToggleButtons(); inp.focus({ preventScroll: true }); };
  btnHint.onclick = () => { prefs = C.Prefs.set({ hint: !prefs.hint }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "hint", enabled: prefs.hint }); syncToggleButtons(); syncPromptDOM(false); inp.focus({ preventScroll: true }); };
  btnKb.onclick = () => { prefs = C.Prefs.set({ liveKb: !prefs.liveKb }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "live_kb", enabled: prefs.liveKb }); syncToggleButtons(); syncPromptDOM(false); inp.focus({ preventScroll: true }); };
  btnSound.onclick = () => { prefs = C.Prefs.set({ sound: !prefs.sound }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "sound", enabled: prefs.sound }); syncToggleButtons(); inp.focus({ preventScroll: true }); };
  btnFx.onclick = () => { prefs = C.Prefs.set({ fx: !prefs.fx }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "fx", enabled: prefs.fx }); syncToggleButtons(); inp.focus({ preventScroll: true }); };
  btnRestart.onclick = () => { if (window.trackEvent) window.trackEvent("typing_round_reset", { topic: prefs.topic, tier: prefs.tier }); startNewRound(); inp.focus({ preventScroll: true }); };
  btnSaveNow.onclick = () => { if (qIdx > 0 && !roundFinished) completeRound(); };

  // ---------- Distraction-Free Arena Fullscreen Mode ----------
  let fallbackFs = false;
  function nativeFsEl() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }
  function isArenaFs() {
    return nativeFsEl() === arena || fallbackFs;
  }
  function syncFsState() {
    const active = isArenaFs();
    arena.classList.toggle("is-fs", fallbackFs);
    document.body.classList.toggle("ty-fs-lock", fallbackFs);
    if (btnFs) {
      btnFs.textContent = active ? T.fsExit : T.fsEnter;
      btnFs.classList.toggle("on", active);
    }
    setTimeout(() => {
      resizeCanvas();
      syncPromptDOM(false);
      inp.focus({ preventScroll: true });
    }, 40);
  }
  async function toggleFullscreen() {
    if (isArenaFs()) {
      fallbackFs = false;
      if (nativeFsEl()) {
        try {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } catch (e) {}
      }
      syncFsState();
      if (window.trackEvent) window.trackEvent("typing_fullscreen_toggle", { fullscreen: false });
      return;
    }
    let enteredNative = false;
    try {
      if (arena.requestFullscreen) {
        await arena.requestFullscreen();
        enteredNative = true;
      } else if (arena.webkitRequestFullscreen) {
        arena.webkitRequestFullscreen();
        enteredNative = true;
      }
    } catch (e) {
      enteredNative = false;
    }
    if (!enteredNative) fallbackFs = true;
    syncFsState();
    if (window.trackEvent) window.trackEvent("typing_fullscreen_toggle", { fullscreen: true, mode: enteredNative ? "native" : "css" });
  }
  if (btnFs) btnFs.onclick = toggleFullscreen;
  document.addEventListener("fullscreenchange", syncFsState);
  document.addEventListener("webkitfullscreenchange", syncFsState);

  function openWpmModal() {
    if (wpmModal) {
      wpmModal.hidden = false;
      if (window.trackEvent) window.trackEvent("typing_wpm_info_open", {});
    }
  }
  function closeWpmModal() {
    if (wpmModal && !wpmModal.hidden) {
      wpmModal.hidden = true;
      inp.focus({ preventScroll: true });
    }
  }
  if (btnWpmInfo) btnWpmInfo.onclick = openWpmModal;
  if (btnWpmInfo2) btnWpmInfo2.onclick = e => { e.stopPropagation(); openWpmModal(); };
  if (wpmModalClose) wpmModalClose.onclick = closeWpmModal;
  if (wpmModal) {
    wpmModal.addEventListener("click", e => { if (e.target === wpmModal) closeWpmModal(); });
  }
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (wpmModal && !wpmModal.hidden) {
        e.preventDefault();
        closeWpmModal();
      } else if (fallbackFs) {
        e.preventDefault();
        fallbackFs = false;
        syncFsState();
      }
    }
  });

  function currentItem() {
    return queue[qIdx] || { topic: "js", text: "" };
  }

  function startNewRound() {
    queue = buildQueue();
    qIdx = 0;
    typed = "";
    roundFinished = false;
    winStartAt = 0;
    lastKeyAt = 0;
    winCorrectChars = 0;
    winRawKeystrokes = 0;
    liveWpm = 0;
    sparkHistory = [];
    roundBankedMs = 0;
    roundCorrectChars = 0;
    roundTotalKeys = 0;
    roundErrors = 0;
    combo = 0;
    maxCombo = 0;
    idleResets = 0;
    roundCard.hidden = true;
    idleWrap.classList.remove("warn", "reset-flash");
    idleTxt.textContent = T.idleReady;
    idleBar.style.width = "100%";
    statusDot.classList.add("idle");
    arena.classList.remove("overdrive-1", "overdrive-2", "overdrive-3");
    renderToolbar();
    loadPrompt(0);
    updateHud(performance.now());
    renderSparkline();
    refreshBottomTelemetry();
  }

  function loadPrompt(idx) {
    if (prefs.roundLen === 0 && idx >= queue.length - 2) {
      queue = queue.concat(buildQueue());
    }
    qIdx = idx;
    typed = "";
    inp.value = "";
    const cur = currentItem();
    const tpName = C.TOPICS[cur.topic] ? C.TOPICS[cur.topic].en.toUpperCase() : cur.topic;
    topicBadge.textContent = `[${tpName}]`;
    charsEl.innerHTML = Array.from(cur.text).map(ch =>
      `<span class="ty-ch${ch === " " ? " space" : ""}">${esc(ch)}</span>`
    ).join("") + `<span class="ty-caret idle" id="tg-caret"></span>`;

    const nxt = queue[qIdx + 1];
    const hasMore = prefs.roundLen === 0 || (qIdx + 1 < prefs.roundLen);
    nextPreview.innerHTML = (nxt && hasMore) ? `<b>${esc(T.nextUp)}</b> ${esc(nxt.text)}` : "";
    btnSaveNow.hidden = !(prefs.roundLen === 0 && qIdx >= 1);
    syncPromptDOM(false);
  }

  function getCaretArenaCoords() {
    const caret = $("#tg-caret", charsEl);
    if (!caret) return { x: arena.clientWidth / 2, y: 180 };
    const cr = caret.getBoundingClientRect();
    const ar = arena.getBoundingClientRect();
    return { x: cr.left - ar.left + 2, y: cr.top - ar.top + cr.height / 2 };
  }

  function syncPromptDOM(justTyped) {
    const cur = currentItem();
    const spans = $$(".ty-ch", charsEl);
    spans.forEach((sp, i) => {
      sp.classList.remove("ok", "err");
      if (i < typed.length) sp.classList.add(typed[i] === cur.text[i] ? "ok" : "err");
    });
    const caret = $("#tg-caret", charsEl);
    if (caret && spans.length) {
      const idx = Math.min(typed.length, spans.length - 1);
      const ref = spans[idx];
      const x = typed.length >= spans.length ? ref.offsetLeft + ref.offsetWidth : ref.offsetLeft;
      const y = ref.offsetTop + 2;
      caret.style.transform = `translate(${x}px, ${y}px)`;
      caret.classList.toggle("idle", !winStartAt || !justTyped);
    }

    const nextCh = cur.text[typed.length] || "";
    if (prefs.liveKb) C.highlightChar(kbDrawer, nextCh);
    if (prefs.hint && nextCh) {
      const info = C.infoForChar(nextCh);
      if (info) {
        hintEl.innerHTML = `<span class="ty-fdot" style="background:${info.finger.color}"></span> <span>${esc(C.describeStroke(nextCh))}</span>`;
      } else hintEl.textContent = "";
    } else {
      hintEl.textContent = "";
    }
  }

  function updateOverdriveVisual() {
    arena.classList.remove("overdrive-1", "overdrive-2", "overdrive-3");
    comboCard.classList.remove("hot", "over");
    if (!prefs.fx) return;
    if (combo >= 60) { arena.classList.add("overdrive-3"); comboCard.classList.add("over"); }
    else if (combo >= 30) { arena.classList.add("overdrive-2"); comboCard.classList.add("hot"); }
    else if (combo >= 15) { arena.classList.add("overdrive-1"); comboCard.classList.add("hot"); }
  }

  function renderSparkline() {
    if (!sparkSvg) return;
    if (sparkHistory.length < 2) {
      sparkSvg.innerHTML = `<line x1="0" y1="22" x2="150" y2="22" stroke="#242f3f" stroke-dasharray="3,3"></line>`;
      return;
    }
    const maxV = Math.max(60, ...sparkHistory);
    const pts = sparkHistory.map((v, i) => {
      const x = (i / (sparkHistory.length - 1)) * 146 + 2;
      const y = 24 - (Math.min(v, maxV) / maxV) * 21;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    sparkSvg.innerHTML = `<polyline fill="none" stroke="#56d364" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts}"></polyline>`;
  }

  function triggerFiveSecondIdleReset(now) {
    if (winStartAt && lastKeyAt >= winStartAt) {
      roundBankedMs += Math.max(250, lastKeyAt - winStartAt);
    }
    winStartAt = 0;
    lastKeyAt = 0;
    winCorrectChars = 0;
    winRawKeystrokes = 0;
    liveWpm = 0;
    combo = 0;
    idleResets++;
    sparkHistory = [];
    renderSparkline();
    updateOverdriveVisual();
    C.AudioFX.idleReset();
    statusDot.classList.add("idle");

    idleWrap.classList.remove("warn");
    idleWrap.classList.add("reset-flash");
    idleBar.style.width = "0%";
    idleTxt.textContent = T.idleResetMsg;
    if (window.trackEvent) window.trackEvent("typing_idle_reset", { idle_resets: idleResets, topic: prefs.topic, tier: prefs.tier });
    syncPromptDOM(false);
    updateHud(now);
  }

  function updateHud(now) {
    if (winStartAt > 0) {
      const elapsedSec = Math.max((now - winStartAt) / 1000, 1.1);
      liveWpm = Math.round((winCorrectChars / 5) / (elapsedSec / 60));
      const idleMs = now - lastKeyAt;
      const remainMs = Math.max(0, IDLE_LIMIT_MS - idleMs);
      const pct = (remainMs / IDLE_LIMIT_MS) * 100;
      idleBar.style.width = pct.toFixed(1) + "%";
      idleWrap.classList.toggle("warn", remainMs < 2000);
      idleWrap.classList.remove("reset-flash");
      idleTxt.textContent = T.idleCountdown.replace("{s}", (remainMs / 1000).toFixed(1));
    } else {
      liveWpm = 0;
    }

    wpmVal.innerHTML = `${liveWpm}<small>wpm</small>`;
    const activeSec = ((roundBankedMs + (winStartAt ? Math.max(0, (lastKeyAt || now) - winStartAt) : 0)) / 1000);
    wpmSub.textContent = idleResets > 0 ? `resets:${idleResets} · t:${activeSec.toFixed(1)}s` : `t:${activeSec.toFixed(1)}s`;

    const acc = roundTotalKeys > 0 ? ((roundTotalKeys - roundErrors) / roundTotalKeys) * 100 : 100;
    accVal.innerHTML = `${acc.toFixed(acc >= 99.95 ? 0 : 1)}<small>%</small>`;
    accSub.textContent = `err:${roundErrors}`;

    const mult = combo >= 60 ? "x4" : combo >= 30 ? "x3" : combo >= 15 ? "x2" : "x1";
    comboVal.innerHTML = `${combo}<small>${mult}</small>`;
    comboSub.textContent = `max:${maxCombo}`;

    const totalLbl = prefs.roundLen === 0 ? "inf" : String(prefs.roundLen);
    const shownIdx = roundFinished ? qIdx : Math.min(qIdx + 1, prefs.roundLen || qIdx + 1);
    progVal.innerHTML = `${shownIdx}<small>/${totalLbl}</small>`;
    progSub.textContent = TH ? C.TIERS[prefs.tier].th : C.TIERS[prefs.tier].en;

    const benchWpm = roundFinished ? calcRoundFinalStats().wpm : liveWpm;
    const b = C.classifyWpm(benchWpm, prefs.tier);
    benchBadge.className = "ty-bench-badge " + b.id;
    benchBadge.textContent = b.label;
    benchZone.style.left = b.zoneLeft + "%";
    benchZone.style.width = b.zoneWidth + "%";
    benchFill.style.width = b.pct + "%";
    benchMinLbl.textContent = "0";
    benchAvgLbl.textContent = `avg[${b.rangeStr}]`;
    benchMaxLbl.textContent = b.scaleMax + "+";
  }

  function calcRoundFinalStats() {
    const activeMs = Math.max(roundBankedMs, 1000);
    const mins = activeMs / 60000;
    const wpm = Math.round((roundCorrectChars / 5) / mins);
    const rawWpm = Math.round((roundTotalKeys / 5) / mins);
    const acc = roundTotalKeys > 0 ? ((roundTotalKeys - roundErrors) / roundTotalKeys) * 100 : 100;
    return { wpm, rawWpm, acc, sec: activeMs / 1000 };
  }

  function completeRound() {
    if (winStartAt > 0 && lastKeyAt >= winStartAt) {
      roundBankedMs += Math.max(300, lastKeyAt - winStartAt);
    }
    winStartAt = 0;
    lastKeyAt = 0;
    liveWpm = 0;
    roundFinished = true;
    statusDot.classList.add("idle");

    const prevRounds = C.Telemetry.getRounds();
    const stats = calcRoundFinalStats();
    const saved = C.Telemetry.saveRound({
      topic: prefs.topic,
      tier: prefs.tier,
      prompts: qIdx,
      wpm: stats.wpm,
      rawWpm: stats.rawWpm,
      acc: stats.acc,
      chars: roundCorrectChars,
      errors: roundErrors,
      maxCombo,
      resets: idleResets,
      sec: stats.sec
    });

    const bench = C.classifyWpm(saved.wpm, prefs.tier);
    if (window.trackEvent) {
      window.trackEvent("typing_round_complete", {
        topic: saved.topic,
        tier: saved.tier,
        prompts: saved.prompts,
        wpm: saved.wpm,
        raw_wpm: saved.rawWpm,
        acc: saved.acc,
        chars: saved.chars,
        errors: saved.errors,
        max_combo: saved.maxCombo,
        resets: saved.resets,
        duration_sec: saved.sec,
        benchmark_class: bench.id
      });
    }
    let impHtml = `<span style="color:#8b949e">${esc(T.firstBaseline)}</span>`;
    if (prevRounds.length >= 1) {
      const baseSlice = prevRounds.slice(0, Math.min(3, prevRounds.length));
      const baseAvg = Math.round(baseSlice.reduce((s, r) => s + r.wpm, 0) / baseSlice.length);
      const diff = saved.wpm - baseAvg;
      const sign = diff >= 0 ? "+" : "";
      const col = diff >= 0 ? "#56d364" : "#e3b341";
      impHtml = `${esc(T.vsBaseline)} <b style="color:${col}">${sign}${diff} WPM</b> (${baseAvg} -> ${saved.wpm} WPM)`;
    }

    roundCard.hidden = false;
    roundCard.innerHTML = `
      <h3>${esc(T.roundSaved)}</h3>
      <div style="font-size:12.5px;color:#c9d1d9;margin-bottom:6px"><b>${esc(bench.label)}</b> · ${impHtml}</div>
      <div class="ty-round-grid">
        <div class="ty-round-cell"><div class="lbl">NET_WPM</div><div class="val" style="color:#56d364">${saved.wpm}</div></div>
        <div class="ty-round-cell"><div class="lbl">${esc(T.accTitle)}</div><div class="val" style="color:#79c0ff">${saved.acc}%</div></div>
        <div class="ty-round-cell"><div class="lbl">${esc(T.comboTitle)}</div><div class="val" style="color:#e3b341">${saved.maxCombo}x</div></div>
        <div class="ty-round-cell"><div class="lbl">TIME</div><div class="val">${saved.sec}s</div></div>
      </div>
      <div class="row" style="margin-top:8px">
        <button type="button" class="ty-chip on" id="tg-next-round">${esc(T.nextRoundBtn)}</button>
        <a class="ty-chip purple on" href="t03-typing-progress.html">${esc(T.viewProgressBtn)}</a>
      </div>`;

    const nxtBtn = $("#tg-next-round", roundCard);
    if (nxtBtn) nxtBtn.onclick = () => { startNewRound(); inp.focus({ preventScroll: true }); };
    updateHud(performance.now());
    refreshBottomTelemetry();
  }

  let tickCount = 0;
  setInterval(() => {
    if (roundFinished) return;
    const now = performance.now();
    if (winStartAt > 0) {
      if (now - lastKeyAt >= IDLE_LIMIT_MS) {
        triggerFiveSecondIdleReset(now);
        return;
      }
      updateHud(now);
      tickCount++;
      if (tickCount % 5 === 0) {
        sparkHistory.push(liveWpm);
        if (sparkHistory.length > 30) sparkHistory.shift();
        renderSparkline();
      }
    }
  }, 100);

  $(".ty-stage", arena).addEventListener("click", () => inp.focus({ preventScroll: true }));
  inp.addEventListener("focus", () => arena.classList.add("focused"));
  inp.addEventListener("blur", () => arena.classList.remove("focused"));

  inp.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Tab") return;

    if (roundFinished) {
      if (e.key === "Enter") {
        e.preventDefault();
        startNewRound();
      }
      return;
    }

    const now = performance.now();
    const cur = currentItem();

    if (e.key === "Backspace") {
      e.preventDefault();
      if (typed.length > 0) {
        const removedIdx = typed.length - 1;
        if (typed[removedIdx] === cur.text[removedIdx]) {
          if (winCorrectChars > 0) winCorrectChars--;
          if (roundCorrectChars > 0) roundCorrectChars--;
        }
        typed = typed.slice(0, -1);
        if (winStartAt > 0) lastKeyAt = now;
        syncPromptDOM(true);
        updateHud(now);
      }
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      const exp = cur.text[typed.length];
      if (exp === undefined) return;

      if (!winStartAt) {
        winStartAt = now;
        statusDot.classList.remove("idle");
        idleWrap.classList.remove("reset-flash");
      }
      lastKeyAt = now;
      winRawKeystrokes++;
      roundTotalKeys++;

      const ok = e.key === exp;
      C.Telemetry.recordKey(exp, ok);

      if (ok) {
        winCorrectChars++;
        roundCorrectChars++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        C.AudioFX.click(combo);
        updateOverdriveVisual();

        typed += e.key;
        syncPromptDOM(true);
        const pos = getCaretArenaCoords();
        const sparkColor = combo >= 60 ? "#e3b341" : combo >= 30 ? "#22d3ee" : "#56d364";
        spawnSparks(pos.x, pos.y, sparkColor, combo >= 30 ? 9 : 5);
      } else {
        roundErrors++;
        combo = 0;
        C.AudioFX.error();
        updateOverdriveVisual();
        if (prefs.liveKb) C.flashWrongKey(kbDrawer, e.key);
        arena.classList.remove("is-err");
        void arena.offsetWidth;
        arena.classList.add("is-err");
        const pos = getCaretArenaCoords();
        spawnSparks(pos.x, pos.y, "#ff5f56", 7);

        if (!prefs.strict) {
          typed += e.key;
          syncPromptDOM(true);
        }
      }

      updateHud(now);

      if (typed.length >= cur.text.length) {
        C.AudioFX.lineComplete();
        C.updateHeatmap(heatKb, heatSummary);
        if (window.trackEvent) window.trackEvent("typing_line_complete", { topic: cur.topic, tier: prefs.tier, line_index: qIdx + 1, live_wpm: liveWpm, combo });
        if (prefs.fx && sweepEl) {
          sweepEl.classList.remove("run");
          void sweepEl.offsetWidth;
          sweepEl.classList.add("run");
        }
        const nextIdx = qIdx + 1;
        if (prefs.roundLen > 0 && nextIdx >= prefs.roundLen) {
          qIdx = nextIdx;
          completeRound();
        } else {
          loadPrompt(nextIdx);
        }
      }
    }
  });

  startNewRound();
  setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
})();
