// Homebrew TUI Coding Typing Game (t02-typing-trainer): 9 coding stacks, common/uncommon efficiency-weighted scheduler, live WPM & 5s reset
(() => {
  const C = window.TypingCore;
  if (!C) return;

  // 9 stacks x 3 tiers x (8 common + 8 uncommon) = 432 single-line prompts (0 newlines, light on nested brackets)
  // c = common high-frequency daily tokens/statements; u = uncommon / specialized stdlib & advanced idioms
  const BANK = {
    js: {
      keywords: {
        c: [
          "const let var if else for while return",
          "function async await import export default from",
          "true false null undefined this new class",
          "map filter find includes push slice length",
          "try catch throw Error console.log JSON.parse",
          "fetch response status ok headers json text",
          "Object.keys Object.values Array.isArray Promise.all",
          "addEventListener querySelector classList dataset value"
        ],
        u: [
          "WeakMap WeakSet Symbol BigInt Reflect Proxy",
          "Promise.allSettled Promise.any queueMicrotask structuredClone",
          "Object.fromEntries Object.freeze Object.defineProperty",
          "AbortController Intl.DateTimeFormat ResizeObserver MutationObserver",
          "requestAnimationFrame performance.now crypto.randomUUID",
          "Uint8Array TextEncoder TextDecoder URLSearchParams",
          "instanceof typeof void delete debugger yield",
          "encodeURIComponent decodeURIComponent Number.isSafeInteger"
        ]
      },
      oneliners: {
        c: [
          "const res = await fetch(apiUrl);",
          "const active = users.filter(u => u.isActive);",
          "if (!res.ok) throw new Error(\"Request failed\");",
          "const ids = items.map(item => item.id);",
          "export default async function handler(req, res)",
          "const port = Number(process.env.PORT) || 3000;",
          "const clean = input.trim().toLowerCase();",
          "const total = prices.reduce((sum, n) => sum + n, 0);"
        ],
        u: [
          "const ctrl = new AbortController();",
          "const clone = structuredClone(initialState);",
          "const params = new URLSearchParams(location.search);",
          "const settled = await Promise.allSettled(tasks);",
          "const bytes = new TextEncoder().encode(payload);",
          "queueMicrotask(() => flushPendingUpdates());",
          "const fmt = new Intl.NumberFormat(\"en-US\");",
          "Object.freeze(defaultConfig);"
        ]
      },
      power: {
        c: [
          "const slug = title.trim().toLowerCase().replace(/\\s+/g, \"-\");",
          "const token = req.headers.authorization ?? \"\";",
          "const unique = Array.from(new Set(tags.filter(Boolean)));",
          "export const formatUsd = cents => (cents / 100).toFixed(2);",
          "const isExpired = Date.now() - session.issuedAt > ttlMs;",
          "localStorage.setItem(\"theme\", userTheme);",
          "el.classList.toggle(\"is-open\", isExpanded);",
          "const env = process.env.NODE_ENV ?? \"development\";"
        ],
        u: [
          "const byId = Object.fromEntries(rows.map(r => [r.id, r]));",
          "const sig = await crypto.subtle.digest(\"SHA-256\", data);",
          "const observer = new IntersectionObserver(onIntersect);",
          "const elapsed = (performance.now() - startMs).toFixed(1);",
          "const safe = String(raw ?? \"\").normalize(\"NFKC\").slice(0, 120);",
          "Reflect.defineProperty(target, \"id\", { writable: false });",
          "const stream = response.body.pipeThrough(new TextDecoderStream());",
          "const id = crypto.randomUUID().replace(/-/g, \"\");"
        ]
      }
    },
    python: {
      keywords: {
        c: [
          "def return if elif else for in while",
          "import from as class self None True False",
          "and or not is pass break continue raise",
          "try except finally with async await lambda",
          "list dict set tuple str int float bool",
          "len range enumerate zip print open super",
          "append extend items keys values get pop",
          "isinstance getattr setattr hasattr property staticmethod"
        ],
        u: [
          "yield nonlocal global del assert __init__ __repr__",
          "dataclass field TypedDict Protocol Literal Optional",
          "itertools functools collections pathlib contextlib asyncio",
          "defaultdict Counter deque namedtuple lru_cache partial",
          "classmethod abstractmethod __enter__ __exit__ __slots__",
          "splitlines partition rstrip removeprefix removesuffix",
          "bisect heapq secrets hashlib hmac traceback",
          "Callable Sequence Iterable Mapping Generator Any"
        ]
      },
      oneliners: {
        c: [
          "def get_active_users(users: list) -> list:",
          "names = [u.name for u in users if u.is_active]",
          "with open(\"config.json\", \"r\") as f:",
          "user_id = payload.get(\"user_id\", None)",
          "if not token or len(token) < 16:",
          "for idx, row in enumerate(records):",
          "return {\"status\": \"ok\", \"count\": total}",
          "items.sort(key=lambda x: x.created_at, reverse=True)"
        ],
        u: [
          "from dataclasses import dataclass, field",
          "from collections import defaultdict, Counter",
          "token = secrets.token_urlsafe(32)",
          "counts = Counter(event.kind for event in events)",
          "path = Path(__file__).resolve().parent / \"data\"",
          "results = await asyncio.gather(*pending_tasks)",
          "with contextlib.suppress(FileNotFoundError):",
          "@functools.lru_cache(maxsize=256)"
        ]
      },
      power: {
        c: [
          "clean_email = raw_email.strip().lower()",
          "logger.info(\"Processed %d items in %.2fs\", count, elapsed)",
          "raise ValueError(f\"Invalid status: {status}\")",
          "env = os.environ.get(\"APP_ENV\", \"development\")",
          "by_id = {row.id: row for row in rows}",
          "chunks = [data[i:i + 50] for i in range(0, len(data), 50)]",
          "if isinstance(val, str) and val.startswith(\"Bearer \"):",
          "updated_at = datetime.now(timezone.utc).isoformat()"
        ],
        u: [
          "digest = hmac.compare_digest(actual_sig, expected_sig)",
          "grouped = itertools.groupby(sorted_rows, key=lambda r: r.org_id)",
          "proc = subprocess.run([\"git\", \"rev-parse\", \"HEAD\"], check=True)",
          "slug = re.sub(r\"[^a-z0-9]+\", \"-\", title.lower()).strip(\"-\")",
          "conn_timeout = aiohttp.ClientTimeout(total=10.0)",
          "__all__ = [\"Client\", \"AuthError\", \"parse_token\"]",
          "next_item = next((x for x in items if x.ready), None)",
          "os.chmod(key_path, 0o600)"
        ]
      }
    },
    csharp: {
      keywords: {
        c: [
          "using namespace public private class var return",
          "if else foreach for while switch case break",
          "async await Task string int bool void null",
          "new this base static readonly const override",
          "List Dictionary IEnumerable FirstOrDefault Where Select",
          "try catch finally throw Exception Console.WriteLine",
          "get set init required record interface enum",
          "true false is as nameof typeof ToList"
        ],
        u: [
          "sealed abstract virtual internal protected partial struct",
          "Span ReadOnlySpan Memory ValueTask CancellationToken IAsyncEnumerable",
          "ConfigureAwait Interlocked SemaphoreSlim Channel ConcurrentDictionary",
          "StringComparison CultureInfo TimeSpan Guid DateTimeOffset",
          "OrderByDescending GroupBy SelectMany Any All DistinctBy",
          "JsonSerializer HttpClient ILogger IServiceCollection AddScoped",
          "stackalloc unsafe fixed volatile ref out in",
          "ArgumentNullException InvalidOperationException NotImplementedException"
        ]
      },
      oneliners: {
        c: [
          "public async Task<User?> GetUserByIdAsync(Guid id)",
          "var active = users.Where(u => u.IsActive).ToList();",
          "if (string.IsNullOrWhiteSpace(email)) return null;",
          "private readonly ILogger<AuthService> _logger;",
          "public record LoginRequest(string Email, string Password);",
          "var count = await _db.Users.CountAsync(ct);",
          "foreach (var item in order.LineItems)",
          "return Ok(new { Status = \"ok\", Id = user.Id });"
        ],
        u: [
          "await stream.CopyToAsync(output, ct).ConfigureAwait(false);",
          "using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);",
          "private static readonly SemaphoreSlim Gate = new(1, 1);",
          "ReadOnlySpan<char> slice = input.AsSpan(0, 16);",
          "var map = items.ToDictionary(x => x.Id, x => x.Name);",
          "public async IAsyncEnumerable<LogEntry> ReadLogsAsync()",
          "ArgumentNullException.ThrowIfNull(request);",
          "var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();"
        ]
      },
      power: {
        c: [
          "builder.Services.AddScoped<ITokenService, TokenService>();",
          "var conn = builder.Configuration.GetConnectionString(\"Default\");",
          "var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);",
          "if (!ModelState.IsValid) return BadRequest(ModelState);",
          "var ids = records.Select(r => r.Id).Distinct().ToArray();",
          "_logger.LogInformation(\"Order {OrderId} paid\", order.Id);",
          "var port = Environment.GetEnvironmentVariable(\"PORT\") ?? \"8080\";",
          "return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);"
        ],
        u: [
          "bool match = CryptographicOperations.FixedTimeEquals(a, b);",
          "var eq = string.Equals(a, b, StringComparison.OrdinalIgnoreCase);",
          "Interlocked.Increment(ref _activeConnections);",
          "var json = JsonSerializer.Serialize(payload, JsonDefaults.Web);",
          "app.MapGet(\"/healthz\", () => Results.Ok(\"healthy\"));",
          "var top = scores.OrderByDescending(s => s.Points).Take(10);",
          "byte[] key = RandomNumberGenerator.GetBytes(32);",
          "await _db.Database.BeginTransactionAsync(ct);"
        ]
      }
    },
    go: {
      keywords: {
        c: [
          "package import func return var const type struct",
          "if else for range switch case default defer",
          "nil true false err string int bool byte",
          "make append len cap map slice interface chan",
          "go select break continue fallthrough error fmt",
          "context http json time strings strconv errors",
          "Sprintf Errorf Println New Read Write Close",
          "StatusOK StatusBadRequest StatusUnauthorized Header Set"
        ],
        u: [
          "sync Mutex RWMutex WaitGroup Once atomic Pool",
          "WithCancel WithTimeout WithDeadline Background TODO",
          "io.Reader io.Writer io.Copy bufio.Scanner bytes.Buffer",
          "errors.Is errors.As fmt.Errorf slog.Info slog.Error",
          "filepath.Join os.ReadFile os.WriteFile os.Getenv",
          "slices.Sort slices.Contains maps.Clone net.Listen",
          "Unmarshal Marshal NewDecoder NewEncoder http.NewRequestWithContext",
          "uint64 int64 float64 uintptr rune chan<- <-chan"
        ]
      },
      oneliners: {
        c: [
          "if err != nil { return nil, err }",
          "ctx := r.Context()",
          "defer resp.Body.Close()",
          "users := make([]User, 0, len(rows))",
          "w.Header().Set(\"Content-Type\", \"application/json\")",
          "id, err := strconv.Atoi(r.PathValue(\"id\"))",
          "for i, item := range items {",
          "port := os.Getenv(\"PORT\")"
        ],
        u: [
          "ctx, cancel := context.WithTimeout(ctx, 5*time.Second)",
          "defer cancel()",
          "var mu sync.RWMutex",
          "if errors.Is(err, sql.ErrNoRows) { return nil, ErrNotFound }",
          "req, err := http.NewRequestWithContext(ctx, \"GET\", url, nil)",
          "var wg sync.WaitGroup",
          "slog.Info(\"server listening\", \"addr\", srv.Addr)",
          "b, err := io.ReadAll(io.LimitReader(r.Body, 1<<20))"
        ]
      },
      power: {
        c: [
          "if err := json.NewDecoder(r.Body).Decode(&req); err != nil {",
          "return fmt.Errorf(\"query user %s: %w\", userID, err)",
          "http.Error(w, \"unauthorized\", http.StatusUnauthorized)",
          "token := strings.TrimPrefix(authHeader, \"Bearer \")",
          "srv := &http.Server{Addr: \":8080\", Handler: mux}",
          "now := time.Now().UTC().Format(time.RFC3339)",
          "rows, err := db.QueryContext(ctx, query, orgID)",
          "_ = json.NewEncoder(w).Encode(resp)"
        ],
        u: [
          "ok := subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1",
          "ch := make(chan Job, 64)",
          "atomic.AddInt64(&metrics.totalRequests, 1)",
          "slices.SortFunc(items, func(a, b Item) int { return a.Seq - b.Seq })",
          "sig := make(chan os.Signal, 1)",
          "buf := bytes.NewBuffer(make([]byte, 0, 4096))",
          "if !utf8.ValidString(input) { return ErrInvalidUTF8 }",
          "err := srv.Shutdown(shutdownCtx)"
        ]
      }
    },
    rust: {
      keywords: {
        c: [
          "fn let mut pub struct enum impl match",
          "if else for in while loop return break",
          "use mod crate super self Self const static",
          "Some None Ok Err Option Result Vec String",
          "str usize i32 u64 bool char true false",
          "clone copy iter collect map filter unwrap_or",
          "async await move ref where type trait dyn",
          "println! format! vec! todo! unreachable! derive"
        ],
        u: [
          "Arc Mutex RwLock Rc RefCell Cell Cow Box",
          "PhantomData Pin Future Stream Send Sync Sized",
          "From Into TryFrom AsRef Deref Drop Default",
          "HashMap HashSet BTreeMap VecDeque BinaryHeap PathBuf",
          "serde Serialize Deserialize tokio spawn select join",
          "anyhow bail Context thiserror tracing info warn",
          "unwrap_or_else ok_or_else and_then map_err inspect",
          "#[derive(Debug, Clone)] #[allow(dead_code)] 'static"
        ]
      },
      oneliners: {
        c: [
          "let mut items = Vec::with_capacity(16);",
          "let name = user.name.trim().to_lowercase();",
          "let port: u16 = env_port.parse().unwrap_or(8080);",
          "for (idx, line) in input.lines().enumerate()",
          "pub async fn fetch_user(id: u64) -> Result<User, AppError>",
          "if let Some(token) = req.headers().get(\"authorization\")",
          "let ids: Vec<u64> = rows.iter().map(|r| r.id).collect();",
          "match status { Status::Active => true, _ => false }"
        ],
        u: [
          "let state = Arc::new(RwLock::new(AppState::default()));",
          "let cfg: Config = serde_json::from_slice(&bytes)?;",
          "use std::collections::{HashMap, HashSet};",
          "let guard = shared.lock().expect(\"mutex poisoned\");",
          "let label: Cow<'_, str> = Cow::Borrowed(\"default\");",
          "tokio::time::timeout(Duration::from_secs(5), fut).await?",
          "let path = Path::new(&root).join(\"storage\");",
          "#[derive(Debug, Clone, Serialize, Deserialize)]"
        ]
      },
      power: {
        c: [
          "let user = repo.find_by_id(id).await?.ok_or(Error::NotFound)?;",
          "let active_count = users.iter().filter(|u| u.active).count();",
          "let body = axum::Json(StatusResponse { ok: true });",
          "let host = std::env::var(\"HOST\").unwrap_or_else(|_| \"0.0.0.0\".into());",
          "if payload.is_empty() { return Err(Error::EmptyBody); }",
          "let header = format!(\"Bearer {}\", api_token);",
          "let mut buf = String::with_capacity(256);",
          "tracing::info!(user_id = %user.id, \"session created\");"
        ],
        u: [
          "let handle = tokio::spawn(async move { worker.run().await });",
          "let content = tokio::fs::read_to_string(&config_path).await?;",
          "let mut map: HashMap<String, usize> = HashMap::with_capacity(64);",
          "let bytes = bytes.as_ref().chunks(1024);",
          "impl From<sqlx::Error> for AppError {",
          "let now = SystemTime::now().duration_since(UNIX_EPOCH)?.as_secs();",
          "let shared = Arc::clone(&app_state);",
          "anyhow::ensure!(len <= MAX_BYTES, \"payload too large\");"
        ]
      }
    },
    rails: {
      keywords: {
        c: [
          "def end class module if unless return nil",
          "belongs_to has_many has_one dependent validates",
          "where find_by order limit pluck includes create!",
          "before_action params render json status head",
          "bin/rails server console routes db:migrate test",
          "presence uniqueness allow_nil optional scope",
          "ApplicationRecord ActionController::API Rails.env",
          "present? blank? to_s to_i to_sym freeze"
        ],
        u: [
          "has_secure_password authenticate_by generates_token_for",
          "after_commit around_action skip_before_action rescue_from",
          "with_lock transaction update_all upsert_all find_each",
          "ActiveJob perform_later retry_on discard_on queue_as",
          "ActiveSupport::SecurityUtils secure_compare rate_limit",
          "delegate_missing_to mattr_accessor class_attribute concern",
          "ActionDispatch::Request ActiveStorage::Blob Nokogiri",
          "assert_difference assert_no_difference Minitest::Test"
        ]
      },
      oneliners: {
        c: [
          "User.where(active: true).order(created_at: :desc)",
          "belongs_to :organization, optional: false",
          "validates :email, presence: true, uniqueness: true",
          "before_action :authenticate_user!, except: :index",
          "render json: { status: \"ok\" }, status: :ok",
          "bin/rails g migration AddRoleToUsers role:string",
          "bin/rails db:migrate && bin/rails db:migrate:status",
          "ids = Account.active.pluck(:id)"
        ],
        u: [
          "user = User.authenticate_by(email: email, password: password)",
          "rate_limit to: 10, within: 3.minutes, only: :create",
          "rescue_from ActiveRecord::RecordNotFound, with: :not_found",
          "after_commit :enqueue_welcome_email, on: :create",
          "bin/rails console --sandbox",
          "User.in_batches(of: 500).update_all(archived: true)",
          "generates_token_for :password_reset, expires_in: 15.minutes",
          "bin/rails credentials:edit --environment production"
        ]
      },
      power: {
        c: [
          "params.expect(user: [:name, :email, :role])",
          "Order.includes(:line_items).where(status: :paid).limit(50)",
          "scope :recent, -> { where(\"created_at >= ?\", 7.days.ago) }",
          "Rails.logger.info \"Processed webhook #{event_id}\"",
          "bin/rails routes -g api_v1_users",
          "has_many :sessions, dependent: :destroy",
          "head :no_content",
          "bin/rails test test/integration/sessions_test.rb"
        ],
        u: [
          "ActiveSupport::SecurityUtils.secure_compare(sig, expected)",
          "account.with_lock { account.decrement!(:balance, amount) }",
          "sanitize_sql_like(params[:q].to_s)",
          "ActiveRecord::Base.connected_to(role: :reading) do",
          "expires_in 5.minutes, public: true, stale_while_revalidate: 30.seconds",
          "SendInvoiceJob.set(wait: 2.minutes).perform_later(order.id)",
          "add_index :users, :email, unique: true, algorithm: :concurrently",
          "request.headers[\"X-Request-Id\"]"
        ]
      }
    },
    git: {
      keywords: {
        c: [
          "git status diff add commit push pull fetch",
          "git switch branch merge checkout restore clone",
          "git log stash pop list show remote",
          "HEAD origin main --staged --oneline -m",
          "git reset --soft --hard --amend --no-edit",
          "git rebase --continue --abort cherry-pick",
          "git tag -a -d --tags --prune",
          "git rm mv clean -fd .gitignore"
        ],
        u: [
          "git reflog bisect worktree submodule sparse-checkout",
          "--force-with-lease --autosquash --autostash --ff-only",
          "git blame shortlog rev-parse ls-files describe",
          "git format-patch am apply range-diff notes",
          "git fsck gc prune maintenance archive bundle",
          "--word-diff --stat --name-status --no-merges",
          "HEAD@{1} origin/HEAD refs/heads refs/tags",
          "--recurse-submodules --shallow-since --filter=blob:none"
        ]
      },
      oneliners: {
        c: [
          "git switch -c feat/typing-trainer",
          "git status -s && git diff --stat",
          "git commit -m \"Fix session timeout check\"",
          "git pull --rebase origin main",
          "git log --oneline --graph -n 15",
          "git restore --staged config/routes.rb",
          "git stash push -m \"wip: auth middleware\"",
          "git branch -d feat/old-banner"
        ],
        u: [
          "git push --force-with-lease origin feat/auth",
          "git commit --amend --no-edit",
          "git rebase -i HEAD~4 --autosquash",
          "git cherry-pick -x 3f0c5bf",
          "git worktree add ../hotfix hotfix/tls-cert",
          "git bisect start HEAD v1.2.0",
          "git reflog -n 20",
          "git clone --depth 1 https://github.com/org/repo.git"
        ]
      },
      power: {
        c: [
          "git fetch origin --prune && git rebase origin/main",
          "git reset --soft HEAD~1 && git status -s",
          "git diff main...HEAD --stat",
          "git push origin --delete feat/legacy-modal",
          "git checkout -b hotfix/ssl-renew origin/main",
          "git tag -a v1.4.2 -m \"Release v1.4.2\"",
          "git config --global pull.rebase true",
          "git diff --staged app/controllers/"
        ],
        u: [
          "git log -S \"authenticate_by\" --oneline -p",
          "git blame -L 40,65 app/models/user.rb",
          "git ls-files --others --exclude-standard",
          "git rev-parse --short HEAD",
          "git log --since=\"2 weeks ago\" --no-merges --oneline",
          "git stash apply stash@{1}",
          "git archive --format=tar.gz -o release.tar.gz HEAD",
          "git range-diff origin/main HEAD~3 HEAD"
        ]
      }
    },
    bash: {
      keywords: {
        c: [
          "echo cd ls pwd cp mv rm mkdir",
          "cat head tail grep find sort wc",
          "export env source alias which history clear",
          "if then else fi for in do done",
          "curl -s -I -X POST -H -d -o",
          "true false && || | > >> 2>&1",
          "chmod chown tar gzip zip unzip ln",
          "read sleep date exit return local shift"
        ],
        u: [
          "set -euo pipefail IFS trap mktemp wait",
          "awk sed cut tr uniq xargs tee paste",
          "jq -r --arg select map keys length",
          "shopt builtin command type realpath dirname basename",
          "openssl sha256sum base64 xxd od strings",
          "nohup disown jobs fg bg killall pkill",
          "/dev/null /dev/urandom /proc/self/fd",
          "getopts printf declare readonly unset exec"
        ]
      },
      oneliners: {
        c: [
          "#!/usr/bin/env bash",
          "export PATH=\"$HOME/.local/bin:$PATH\"",
          "grep -rn \"SECRET_KEY\" config/ app/",
          "tail -n 100 -f log/production.log",
          "curl -I -s https://example.com | head -n 5",
          "cp .env.example .env && chmod 600 .env",
          "for f in *.log; do gzip \"$f\"; done",
          "wc -l app/models/*.rb | sort -nr"
        ],
        u: [
          "set -euo pipefail",
          "openssl rand -hex 32",
          "tmp_dir=$(mktemp -d) && trap 'rm -rf \"$tmp_dir\"' EXIT",
          "cat access.log | cut -d' ' -f1 | sort | uniq -c | sort -nr",
          "jq -r '.items[] | .id' response.json",
          "xargs -a urls.txt -n 1 -P 4 curl -fsSO",
          "command -v certbot >/dev/null 2>&1 || exit 1",
          "sha256sum release.tar.gz > release.tar.gz.sha256"
        ]
      },
      power: {
        c: [
          "curl -fsSL https://api.example.com/health | jq -r .status",
          "PORT=${PORT:-3000} RAILS_ENV=production bin/rails s",
          "tar -czf backup_$(date +%F).tar.gz ./storage",
          "find . -type f -name \"*.log\" -mtime +7 -delete",
          "diff -u config/nginx.conf.old config/nginx.conf",
          "history | grep \"docker\" | tail -n 15",
          "echo \"Deploy finished at $(date -u)\"",
          "export RAILS_MASTER_KEY=$(cat config/master.key)"
        ],
        u: [
          "grep -E \" 50[0-4] \" /var/log/nginx/access.log | tail -n 20",
          "awk '{print $1, $9}' access.log | sort | uniq -c | head -n 10",
          "sed -i.bak 's/http:/https:/g' config/deploy.yml",
          "find . -name \"*.rb\" -print0 | xargs -0 wc -l | tail -n 1",
          "while IFS= read -r line; do echo \"$line\"; done < hosts.txt",
          "base64 -d <<< \"$ENCODED_CERT\" > cert.pem",
          "curl --retry 3 --max-time 10 -fsSL \"$WEBHOOK_URL\"",
          "printf '%s\\n' \"${ servers[@] }\" | sort -u"
        ]
      }
    },
    linux: {
      keywords: {
        c: [
          "sudo apt update upgrade install remove autoremove",
          "systemctl status start stop restart reload enable",
          "ls -la df -h du -sh free -m top ps aux",
          "chmod chown adduser usermod passwd su id",
          "ssh scp rsync curl ping dig host",
          "docker ps logs exec compose up -d --build",
          "ufw status allow deny enable reload",
          "/etc/nginx /var/log /var/www /home /tmp"
        ],
        u: [
          "journalctl --since --until --vacuum-time -u -f",
          "ss -tulpn lsof netstat ip route traceroute tcpdump",
          "certbot --nginx --dry-run renew list-timers",
          "crontab logrotate fail2ban-client unattended-upgrades",
          "lsblk blkid mount umount fstab fallocate mkswap",
          "uname -a lscpu vmstat iostat dmesg sysctl",
          "nohup tmux screen strace nice renice ulimit",
          "/etc/systemd/system /etc/ssh/sshd_config /proc/meminfo"
        ]
      },
      oneliners: {
        c: [
          "sudo apt update && sudo apt upgrade -y",
          "sudo systemctl restart nginx",
          "sudo nginx -t && sudo systemctl reload nginx",
          "df -h && free -m",
          "docker compose up -d --build",
          "chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys",
          "sudo chown -R deploy:deploy /var/www/myapp",
          "sudo tail -f /var/log/nginx/error.log"
        ],
        u: [
          "sudo journalctl -u puma -f --lines 50",
          "sudo ufw allow 443/tcp && sudo ufw status",
          "sudo certbot renew --dry-run",
          "lsof -i :3000",
          "ssh-keygen -t ed25519 -C \"deploy@server\"",
          "ps aux --sort=-%mem | head -n 10",
          "sudo systemctl list-timers --all | grep certbot",
          "du -sh /var/log/* | sort -hr | head -n 10"
        ]
      },
      power: {
        c: [
          "rsync -avz --delete ./public/ deploy@server:/var/www/html/",
          "sudo ln -sf /etc/nginx/sites-available/app /etc/nginx/sites-enabled/",
          "docker ps --format \"table {{.Names}}\\t{{.Status}}\"",
          "sudo journalctl -u nginx --since \"1 hour ago\" --no-pager",
          "docker exec -it app-db-1 psql -U postgres",
          "scp -P 2222 backup.sql.gz deploy@server:/srv/backups/",
          "sudo systemctl enable --now docker",
          "grep -i \"failed password\" /var/log/auth.log | tail -n 10"
        ],
        u: [
          "sudo ss -tulpn | grep -E \":80|:443|:3000\"",
          "sudo find /var/log -type f -name \"*.gz\" -mtime +14 -delete",
          "dig +short TXT _acme-challenge.example.com",
          "openssl x509 -in fullchain.pem -noout -dates -subject",
          "sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile",
          "sudo journalctl --vacuum-time=7d",
          "sudo fail2ban-client status sshd",
          "sudo sysctl -w net.core.somaxconn=1024"
        ]
      }
    }
  };

  const ALL_STACKS = ["js", "python", "csharp", "go", "rust", "rails", "git", "bash", "linux"];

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
  const metaRight = $("#tg-meta-right", root);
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
  if (!C.TOPICS[prefs.topic]) prefs = C.Prefs.set({ topic: "all" });
  const isMobileViewport = () => window.innerWidth <= 768;
  // On phone screens, start with the secondary on-screen keyboard collapsed so the arena fits above the OS keyboard (without altering saved PC prefs)
  let mobileKbOverride = isMobileViewport() ? false : null;
  const isLiveKbVisible = () => (mobileKbOverride !== null ? mobileKbOverride : !!prefs.liveKb);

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

  // ---------- Game State & Adaptive Efficiency Scheduler ----------
  const IDLE_LIMIT_MS = 5000;
  let curPrompt = null;
  let nextPrompt = null;
  let recentTexts = [];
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

  // Efficiency score (0..100): combines speed vs programmer benchmark & accuracy.
  // Low/normal efficiency -> mostly common prompts; High efficiency (>=68%) -> uncommon prompts appear frequently!
  function scoreEfficiencyFrom(wpm, accPct, tier) {
    const targetWpm = tier === "keywords" ? 55 : 42;
    if (wpm <= 0) return 0;
    // Accuracy penalty: sloppy typing (<86%) keeps efficiency low so common fundamentals are reinforced first
    if (accPct < 86) return Math.min(25, Math.round((wpm / targetWpm) * 20));
    const accFactor = Math.max(0, Math.min(1, (accPct - 80) / 18)); // 98%+ => 1.0, 92% => 0.67
    const spdFactor = Math.max(0, Math.min(1.28, wpm / targetWpm));
    return Math.max(0, Math.min(100, Math.round(spdFactor * accFactor * 82)));
  }

  function getHistoricalEfficiency() {
    const all = C.Telemetry.getRounds();
    if (!all.length) return 0;
    const matching = prefs.topic === "all" ? all : all.filter(r => r.topic === prefs.topic);
    const src = (matching.length ? matching : all).slice(-3);
    const avgWpm = src.reduce((s, r) => s + r.wpm, 0) / src.length;
    const avgAcc = src.reduce((s, r) => s + r.acc, 0) / src.length;
    return scoreEfficiencyFrom(avgWpm, avgAcc, prefs.tier);
  }

  function getCurrentEfficiency() {
    const histEff = getHistoricalEfficiency();
    if (roundTotalKeys < 15) return histEff;
    const now = performance.now();
    const activeMs = Math.max(1200, roundBankedMs + (winStartAt ? Math.max(0, (lastKeyAt || now) - winStartAt) : 0));
    const sessWpm = (roundCorrectChars / 5) / (activeMs / 60000);
    const sessAcc = ((roundTotalKeys - roundErrors) / roundTotalKeys) * 100;
    const liveEff = scoreEfficiencyFrom(sessWpm, sessAcc, prefs.tier);
    return histEff > 0 ? Math.round(liveEff * 0.75 + histEff * 0.25) : liveEff;
  }

  function uncommonProbability(eff) {
    // Low efficiency (<45%): 88% common, 12% uncommon
    // Medium efficiency (45..67%): 15%..35% uncommon
    // High efficiency (68..100%): ramps sharply from 48% up to 74% uncommon!
    if (eff < 45) return 0.12;
    if (eff < 68) return 0.15 + ((eff - 45) / 23) * 0.20;
    return Math.min(0.74, 0.48 + ((eff - 68) / 32) * 0.26);
  }

  function drawAdaptivePrompt() {
    const eff = getCurrentEfficiency();
    const uProb = uncommonProbability(eff);
    const wantUncommon = Math.random() < uProb;
    const stacks = prefs.topic === "all" ? ALL_STACKS : [prefs.topic];
    const chosenStack = stacks[Math.floor(Math.random() * stacks.length)];
    const bucket = (BANK[chosenStack] && BANK[chosenStack][prefs.tier]) || BANK.js.oneliners;
    const primaryPool = wantUncommon ? bucket.u : bucket.c;
    const fallbackPool = wantUncommon ? bucket.c : bucket.u;

    let candidates = primaryPool.filter(t => !recentTexts.includes(t));
    let isRare = wantUncommon;
    if (!candidates.length) {
      candidates = fallbackPool.filter(t => !recentTexts.includes(t));
      isRare = !wantUncommon;
    }
    if (!candidates.length) {
      candidates = primaryPool;
      isRare = wantUncommon;
    }
    const text = candidates[Math.floor(Math.random() * candidates.length)];
    recentTexts.push(text);
    if (recentTexts.length > 14) recentTexts.shift();
    return { topic: chosenStack, text, rare: isRare };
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

    const kbVis = isLiveKbVisible();
    btnKb.textContent = kbVis ? T.kbOn : T.kbOff;
    btnKb.classList.toggle("on", kbVis);
    kbDrawer.hidden = !kbVis;

    btnSound.textContent = prefs.sound ? T.soundOn : T.soundOff;
    btnSound.classList.toggle("on", prefs.sound);

    btnFx.textContent = prefs.fx ? T.fxOn : T.fxOff;
    btnFx.classList.toggle("on", prefs.fx);
    arena.classList.toggle("fx-on", prefs.fx);
  }

  btnStrict.onclick = () => { prefs = C.Prefs.set({ strict: !prefs.strict }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "strict", enabled: prefs.strict }); syncToggleButtons(); inp.focus({ preventScroll: true }); };
  btnHint.onclick = () => { prefs = C.Prefs.set({ hint: !prefs.hint }); if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "hint", enabled: prefs.hint }); syncToggleButtons(); syncPromptDOM(false); inp.focus({ preventScroll: true }); };
  btnKb.onclick = () => {
    const nextVis = !isLiveKbVisible();
    if (isMobileViewport()) mobileKbOverride = nextVis;
    else prefs = C.Prefs.set({ liveKb: nextVis });
    if (window.trackEvent) window.trackEvent("typing_setting_toggle", { setting: "live_kb", enabled: nextVis });
    syncToggleButtons();
    syncPromptDOM(false);
    inp.focus({ preventScroll: true });
  };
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
    return curPrompt || { topic: "js", text: "", rare: false };
  }

  function updateMetaRow() {
    const cur = currentItem();
    const tpName = C.TOPICS[cur.topic] ? C.TOPICS[cur.topic].en.toUpperCase() : cur.topic.toUpperCase();
    topicBadge.textContent = cur.rare ? `[${tpName} · UNCOMMON]` : `[${tpName} · COMMON]`;
    topicBadge.style.borderColor = cur.rare ? "rgba(227, 179, 65, 0.55)" : "rgba(63, 185, 80, 0.4)";
    topicBadge.style.color = cur.rare ? "#e3b341" : "#56d364";
    if (metaRight) {
      const eff = getCurrentEfficiency();
      const poolMode = eff >= 68 ? "uncommon:high" : eff >= 45 ? "uncommon:med" : "common:focus";
      metaRight.textContent = `eff:${eff}% (${poolMode}) · backspace:on`;
    }
  }

  function startNewRound() {
    recentTexts = [];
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
    curPrompt = drawAdaptivePrompt();
    nextPrompt = drawAdaptivePrompt();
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

  // Sentinel space in <input> allows Android/iOS soft keyboards to emit Backspace & character diffs via `input` events
  function resetInputSentinel() {
    inp.value = " ";
    try { inp.setSelectionRange(1, 1); } catch (e) {}
  }

  function normalizeTypedChar(ch) {
    if (ch === "\u2018" || ch === "\u2019" || ch === "\u02BC") return "'";
    if (ch === "\u201C" || ch === "\u201D") return "\"";
    if (ch === "\u00A0") return " ";
    return ch;
  }

  function loadPrompt(idx) {
    if (idx > 0) {
      curPrompt = nextPrompt || drawAdaptivePrompt();
      nextPrompt = drawAdaptivePrompt();
    }
    qIdx = idx;
    typed = "";
    resetInputSentinel();
    const cur = currentItem();
    updateMetaRow();
    charsEl.innerHTML = Array.from(cur.text).map(ch =>
      `<span class="ty-ch${ch === " " ? " space" : ""}">${esc(ch)}</span>`
    ).join("") + `<span class="ty-caret idle" id="tg-caret"></span>`;

    const hasMore = prefs.roundLen === 0 || (qIdx + 1 < prefs.roundLen);
    nextPreview.innerHTML = (nextPrompt && hasMore) ? `<b>${esc(T.nextUp)}</b> ${esc(nextPrompt.text)}` : "";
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
    if (isLiveKbVisible()) C.highlightChar(kbDrawer, nextCh);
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

    updateMetaRow();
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
    const finalEff = scoreEfficiencyFrom(stats.wpm, stats.acc, prefs.tier);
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
        efficiency: finalEff,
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
      <div style="font-size:12.5px;color:#c9d1d9;margin-bottom:6px"><b>${esc(bench.label)}</b> · eff:${finalEff}% · ${impHtml}</div>
      <div class="ty-round-grid">
        <div class="ty-round-cell"><div class="lbl">NET_WPM</div><div class="val" style="color:#56d364">${saved.wpm}</div></div>
        <div class="ty-round-cell"><div class="lbl">${esc(T.accTitle)}</div><div class="val" style="color:#79c0ff">${saved.acc}%</div></div>
        <div class="ty-round-cell"><div class="lbl">EFFICIENCY</div><div class="val" style="color:#22d3ee">${finalEff}%</div></div>
        <div class="ty-round-cell"><div class="lbl">${esc(T.comboTitle)}</div><div class="val" style="color:#e3b341">${saved.maxCombo}x</div></div>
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
  inp.addEventListener("focus", () => { arena.classList.add("focused"); resetInputSentinel(); });
  inp.addEventListener("blur", () => arena.classList.remove("focused"));

  let lastKeydownAt = 0;

  function processBackspace(now) {
    const cur = currentItem();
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
  }

  function processChar(rawCh, now) {
    const ch = normalizeTypedChar(rawCh);
    const cur = currentItem();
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

    const ok = ch === exp;
    C.Telemetry.recordKey(exp, ok);

    if (ok) {
      winCorrectChars++;
      roundCorrectChars++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      C.AudioFX.click(combo);
      updateOverdriveVisual();

      typed += ch;
      syncPromptDOM(true);
      const pos = getCaretArenaCoords();
      const sparkColor = combo >= 60 ? "#e3b341" : combo >= 30 ? "#22d3ee" : "#56d364";
      spawnSparks(pos.x, pos.y, sparkColor, combo >= 30 ? 9 : 5);
    } else {
      roundErrors++;
      combo = 0;
      C.AudioFX.error();
      updateOverdriveVisual();
      if (isLiveKbVisible()) C.flashWrongKey(kbDrawer, ch);
      arena.classList.remove("is-err");
      void arena.offsetWidth;
      arena.classList.add("is-err");
      const pos = getCaretArenaCoords();
      spawnSparks(pos.x, pos.y, "#ff5f56", 7);

      if (!prefs.strict) {
        typed += ch;
        syncPromptDOM(true);
      }
    }

    updateHud(now);

    if (typed.length >= cur.text.length) {
      C.AudioFX.lineComplete();
      C.updateHeatmap(heatKb, heatSummary);
      if (window.trackEvent) window.trackEvent("typing_line_complete", { topic: cur.topic, rare: !!cur.rare, tier: prefs.tier, line_index: qIdx + 1, live_wpm: liveWpm, efficiency: getCurrentEfficiency(), combo });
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

  // 1. Desktop / Hardware Keyboard handler (exact PC behavior preserved)
  inp.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Tab") return;
    // Android / IME virtual keyboards emit Unidentified / 229 on keydown — let the `input` listener handle them
    if (e.isComposing || e.key === "Unidentified" || e.keyCode === 229) return;

    if (roundFinished) {
      if (e.key === "Enter") {
        e.preventDefault();
        startNewRound();
      }
      return;
    }

    const now = performance.now();
    if (e.key === "Backspace") {
      e.preventDefault();
      lastKeydownAt = now;
      processBackspace(now);
      resetInputSentinel();
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      lastKeydownAt = now;
      processChar(e.key, now);
      resetInputSentinel();
    }
  });

  // 2. Mobile Soft Keyboard (Android Gboard / Samsung / iOS Safari) fallback via `input` diff against sentinel " "
  inp.addEventListener("input", e => {
    if (e.isComposing) return;
    const now = performance.now();
    if (roundFinished) {
      if (inp.value.includes("\n")) startNewRound();
      else resetInputSentinel();
      return;
    }
    const val = inp.value;
    resetInputSentinel();
    if (now - lastKeydownAt < 15 && val === " ") return;

    if (val === "" || (e.inputType && e.inputType.startsWith("deleteContent"))) {
      processBackspace(now);
      return;
    }
    const added = val.startsWith(" ") ? val.slice(1) : val;
    for (const ch of added) {
      if (ch === "\n" || ch === "\r") continue;
      processChar(ch, performance.now());
      if (roundFinished) break;
    }
  });

  startNewRound();
  if (!isMobileViewport()) {
    setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
})();
