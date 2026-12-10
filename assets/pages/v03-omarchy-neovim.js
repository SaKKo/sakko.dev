// v03-omarchy-neovim: Omarchy-style Neovim (LazyVim defaults) lesson data — engine: assets/nvim-trainer.js
(() => {
  if (!window.NvimTrainer) return;
  const TH = document.documentElement.lang === "th";
  const L = (en, th) => (TH ? th : en);

  // ---------- sample project ----------
  const USER = ["class User < ApplicationRecord", "  has_many :posts", "  validates :email, presence: true", "end"];
  const POST = ["class Post < ApplicationRecord", "  belongs_to :user", "end"];
  const ROUTES = ["Rails.application.routes.draw do", "  resources :users", "  resources :posts", "end"];
  const CTRL = ["class UsersController < ApplicationController", "  def show", "    @user = User.find(params[:id])", "    render json: @user", "  end", "end"];
  const DASH = ["", "     L A Z Y V I M", "", "   f  Find File", "   n  New File", "   g  Find Text", "   r  Recent Files", "   c  Config", "   s  Restore Session", "   x  Lazy Extras", "   l  Lazy", "   q  Quit"];
  const FILES = ["app/models/user.rb", "app/models/post.rb", "app/controllers/users_controller.rb", "config/routes.rb", "Gemfile"];
  const P = {
    user: "app/models/user.rb", post: "app/models/post.rb", routes: "config/routes.rb", ctrl: "app/controllers/users_controller.rb"
  };
  const ed = (buf, cur, file, extra) => Object.assign({ view: "editor", buf, cur, mode: "N", file, popup: null, focus: "edit" }, extra || {});
  const repl = (buf, i, line) => buf.map((l, j) => (j === i ? line : l));
  const finder = (ftitle, items) => ({ view: "finder", ftitle, items: items || null, query: "", popup: null });

  const WHICH = { title: "which-key · <leader>", lines: [
    "<space>  Find Files (Root Dir)    e  Explorer",
    ",        Switch Buffer            b  +buffer",
    "/        Grep (Root Dir)          c  +code",
    "f        +file/find               g  +git",
    "s        +search                  l  Lazy",
    "u        +ui                      q  +quit/session"
  ] };
  const WHICH_F = { title: "which-key · <leader>f", lines: [
    "f  Find Files (Root Dir)     r  Recent",
    "n  New File                  c  Find Config File",
    "b  Buffers                   t  Terminal (Root Dir)"
  ] };
  const T0 = ["▾ blog/", "  ▸ app/", "  ▸ config/", "  ▸ db/", "    Gemfile", "    README.md"];
  const T1 = ["▾ blog/", "  ▾ app/", "    ▸ controllers/", "    ▸ models/", "    ▸ views/", "  ▸ config/", "    Gemfile"];
  const T2 = ["▾ blog/", "  ▾ app/", "    ▾ controllers/", "        users_controller.rb", "    ▸ models/", "    ▸ views/", "  ▸ config/"];
  const GREP = [
    "app/models/post.rb:2   belongs_to :user",
    "app/models/user.rb:2   has_many :posts",
    "app/models/user.rb:3   validates :email, presence: true",
    "config/routes.rb:2     resources :users"
  ];

  const LESSONS = [
    {
      name: L("1 · launch & dashboard", "1 · เปิด & dashboard"),
      init: { view: "shell" },
      steps: [
        { keys: "nvim<CR>", say: L("On Omarchy press <code>Super+Shift+N</code>, or type <code>nvim</code> in a terminal. Let's type it.", "บน Omarchy กด <code>Super+Shift+N</code> หรือพิมพ์ <code>nvim</code> ในเทอร์มินัล ลองพิมพ์เลย"), set: ed(DASH, [3, 3], "", { msg: "⚡ LazyVim loaded 32/40 plugins" }) },
        { keys: "f", say: L("This is the LazyVim dashboard. Each letter is a shortcut — <code>f</code> = Find File.", "นี่คือ dashboard ของ LazyVim แต่ละตัวอักษรคือทางลัด — <code>f</code> = หาไฟล์"), set: finder("Find Files") },
        { keys: "user", live: "query", say: L("Type a few letters of the file name.", "พิมพ์บางตัวอักษรของชื่อไฟล์"), set: { query: "user" } },
        { keys: "<CR>", say: L("Enter opens the top match.", "Enter เปิดผลแรก"), set: ed(USER, [0, 0], P.user, { tabs: ["user.rb"] }) },
        { keys: ":qa<CR>", say: L("<code>:qa</code> quits everything (all windows). <code>Space q q</code> does the same in LazyVim.", "<code>:qa</code> ออกทั้งหมด (ทุกหน้าต่าง) ใน LazyVim ใช้ <code>Space q q</code> ก็ได้"), set: { view: "shell" } }
      ]
    },
    {
      name: L("2 · leader key & which-key", "2 · leader key & which-key"),
      init: ed(USER, [0, 0], P.user, { tabs: ["user.rb"] }),
      steps: [
        { keys: "<Space>", say: L("<b>Space is the leader key.</b> Press it and wait: which-key pops up a menu of everything you can do next.", "<b>Space คือ leader key</b> กดแล้วรอ: which-key จะโชว์เมนูว่ากดอะไรต่อได้บ้าง"), set: { popup: WHICH } },
        { keys: "<Esc>", say: L("<code>Esc</code> closes the menu. You never need to memorise everything — just press Space and read.", "<code>Esc</code> ปิดเมนู ไม่ต้องท่องทุกปุ่ม — กด Space แล้วอ่านเอา"), set: { popup: null } },
        { keys: "<Space>f", say: L("Groups start with <code>+</code>. <code>Space f</code> opens the <i>file/find</i> group.", "กลุ่มคำสั่งขึ้นต้นด้วย <code>+</code> กด <code>Space f</code> เปิดกลุ่ม <i>file/find</i>"), set: { popup: WHICH_F } },
        { keys: "f", say: L("<code>f</code> again = Find Files. So the full shortcut is <code>Space f f</code>.", "กด <code>f</code> อีกที = หาไฟล์ ทางลัดเต็มๆ คือ <code>Space f f</code>"), set: finder("Find Files") },
        { keys: "post", live: "query", say: L("Search for the post model.", "หา model post"), set: { query: "post" } },
        { keys: "<CR>", say: L("Open it.", "เปิดเลย"), set: ed(POST, [0, 0], P.post, { tabs: ["user.rb", "post.rb"] }) },
        { keys: "<Space>sk", say: L("Forgot a shortcut? <code>Space s k</code> searches every keymap.", "ลืมคีย์ลัด? <code>Space s k</code> ค้นหาคีย์ลัดทั้งหมด"), set: finder("Keymaps", ["<leader><space>  Find Files (Root Dir)", "<leader>e  Explorer Snacks", "<leader>gg  Lazygit (Root Dir)", "<leader>bd  Delete Buffer", "<S-h>  Prev Buffer", "<S-l>  Next Buffer", "<C-/>  Terminal (Root Dir)", "gcc  Toggle Comment Line"]) },
        { keys: "lazygit", live: "query", say: L("Type to filter, e.g. <code>lazygit</code>.", "พิมพ์เพื่อกรอง เช่น <code>lazygit</code>"), set: { query: "lazygit" } },
        { keys: "<Esc>", say: L("<code>Esc</code> closes any picker.", "<code>Esc</code> ปิด picker ได้ทุกอัน"), set: ed(POST, [0, 0], P.post, { tabs: ["user.rb", "post.rb"] }) }
      ]
    },
    {
      name: L("3 · find files & text", "3 · หาไฟล์ & ข้อความ"),
      init: ed(USER, [0, 0], P.user, { tabs: ["user.rb"] }),
      steps: [
        { keys: "<Space><Space>", say: L("The #1 shortcut: <code>Space Space</code> = find files in the project.", "คีย์ลัดอันดับ 1: <code>Space Space</code> = หาไฟล์ในโปรเจกต์"), set: finder("Find Files") },
        { keys: "rout", live: "query", say: L("Fuzzy: letters don't need to be next to each other.", "แบบ fuzzy: ตัวอักษรไม่ต้องติดกัน"), set: { query: "rout" } },
        { keys: "<CR>", say: L("Open <code>config/routes.rb</code>.", "เปิด <code>config/routes.rb</code>"), set: ed(ROUTES, [0, 0], P.routes, { tabs: ["user.rb", "routes.rb"] }) },
        { keys: "<Space>,", say: L("<code>Space ,</code> lists open buffers — quickest way back to a file you had open.", "<code>Space ,</code> โชว์ buffer ที่เปิดอยู่ — วิธีที่เร็วที่สุดในการกลับไปไฟล์เดิม"), set: finder("Buffers", [P.routes, P.user]) },
        { keys: "us", live: "query", say: L("Filter…", "กรอง…"), set: { query: "us" } },
        { keys: "<CR>", say: L("…and jump.", "…แล้วกระโดดไป"), set: ed(USER, [0, 0], P.user, { tabs: ["user.rb", "routes.rb"] }) },
        { keys: "<Space>/", say: L("<code>Space /</code> = grep: search <b>inside</b> every file (needs <code>ripgrep</code>).", "<code>Space /</code> = grep: ค้นหา <b>ข้างใน</b> ทุกไฟล์ (ต้องมี <code>ripgrep</code>)"), set: finder("Grep", GREP) },
        { keys: "belongs", live: "query", say: L("Search for <code>belongs</code>.", "ค้นหา <code>belongs</code>"), set: { query: "belongs" } },
        { keys: "<CR>", say: L("Enter opens the file <b>at that line</b>.", "Enter เปิดไฟล์ <b>ตรงบรรทัดนั้น</b> เลย"), set: ed(POST, [1, 2], P.post, { tabs: ["user.rb", "routes.rb", "post.rb"] }) }
      ]
    },
    {
      name: L("4 · explorer & windows", "4 · explorer & หน้าต่าง"),
      init: ed(USER, [0, 0], P.user, { tabs: ["user.rb"], side: null }),
      steps: [
        { keys: "<Space>e", say: L("<code>Space e</code> toggles the file tree on the left, with focus inside it.", "<code>Space e</code> เปิด/ปิด file tree ด้านซ้าย และย้าย focus เข้าไป"), set: { side: T0, scur: 1, focus: "side" } },
        { keys: "<CR>", say: L("Enter (or <code>l</code>) expands a folder.", "Enter (หรือ <code>l</code>) กางโฟลเดอร์"), set: { side: T1, scur: 1 } },
        { keys: "j", say: L("Move with <code>j</code>/<code>k</code>.", "เลื่อนด้วย <code>j</code>/<code>k</code>"), set: { scur: 2 } },
        { keys: "<CR>", say: L("Expand <code>controllers/</code>.", "กาง <code>controllers/</code>"), set: { side: T2, scur: 2 } },
        { keys: "j", say: L("Down to the file.", "ลงไปที่ไฟล์"), set: { scur: 3 } },
        { keys: "<CR>", say: L("Enter opens it in the editor. (<code>a</code> add, <code>d</code> delete, <code>r</code> rename, <code>h</code> collapse.)", "Enter เปิดไฟล์ (<code>a</code> เพิ่ม <code>d</code> ลบ <code>r</code> เปลี่ยนชื่อ <code>h</code> หุบ)"), set: { buf: CTRL, cur: [0, 0], file: P.ctrl, focus: "edit", tabs: ["user.rb", "users_controller.rb"] } },
        { keys: "<C-h>", say: L("<code>Ctrl+h/j/k/l</code> moves between windows. <code>Ctrl+h</code> = window on the left.", "<code>Ctrl+h/j/k/l</code> ย้ายระหว่างหน้าต่าง <code>Ctrl+h</code> = หน้าต่างซ้าย"), set: { focus: "side" } },
        { keys: "<C-l>", say: L("<code>Ctrl+l</code> = back to the right. (<code>Space |</code> splits right, <code>Space -</code> splits below.)", "<code>Ctrl+l</code> = กลับไปขวา (<code>Space |</code> แบ่งจอขวา <code>Space -</code> แบ่งจอล่าง)"), set: { focus: "edit" } },
        { keys: "<Space>e", say: L("<code>Space e</code> again hides the tree.", "<code>Space e</code> อีกครั้งปิด tree"), set: { side: null } }
      ]
    },
    {
      name: L("5 · buffers (tabs)", "5 · buffers (แท็บ)"),
      init: ed(USER, [0, 0], P.user, { tabs: ["user.rb", "post.rb", "routes.rb"] }),
      steps: [
        { keys: "L", say: L("Open files show as tabs on top. <code>Shift+l</code> = next buffer.", "ไฟล์ที่เปิดอยู่โชว์เป็นแท็บด้านบน <code>Shift+l</code> = buffer ถัดไป"), set: { buf: POST, file: P.post } },
        { keys: "L", say: L("Next again.", "ถัดไปอีก"), set: { buf: ROUTES, file: P.routes } },
        { keys: "H", say: L("<code>Shift+h</code> = previous buffer.", "<code>Shift+h</code> = buffer ก่อนหน้า"), set: { buf: POST, file: P.post } },
        { keys: "<Space>bd", say: L("<code>Space b d</code> closes (deletes) the current buffer. The window stays.", "<code>Space b d</code> ปิด buffer ปัจจุบัน หน้าต่างยังอยู่"), set: { buf: ROUTES, file: P.routes, tabs: ["user.rb", "routes.rb"] } },
        { keys: "<Space>bo", say: L("<code>Space b o</code> closes all <b>other</b> buffers — great for cleaning up.", "<code>Space b o</code> ปิด buffer <b>อื่น</b> ทั้งหมด — ไว้เคลียร์ของรก"), set: { tabs: ["routes.rb"] } }
      ]
    },
    {
      name: L("6 · code navigation", "6 · ไล่โค้ด"),
      init: ed(CTRL, [0, 0], P.ctrl, { tabs: ["users_controller.rb"] }),
      steps: [
        { keys: "2j", say: L("Down 2 lines.", "ลง 2 บรรทัด"), set: { cur: [2, 0] } },
        { keys: "gcc", say: L("<code>gcc</code> toggles a comment on the line (<code>gc</code> + motion for more lines).", "<code>gcc</code> เปิด/ปิดคอมเมนต์บรรทัดนี้ (<code>gc</code> + motion สำหรับหลายบรรทัด)"), set: { buf: repl(CTRL, 2, "    # @user = User.find(params[:id])"), cur: [2, 4] } },
        { keys: "gcc", say: L("Again to uncomment.", "กดอีกทีเพื่อเอาคอมเมนต์ออก"), set: { buf: CTRL, cur: [2, 4] } },
        { keys: "fU", say: L("Jump to <code>User</code>.", "กระโดดไปที่ <code>User</code>"), set: { cur: [2, 12] } },
        { keys: "K", say: L("<code>K</code> shows docs for the word under the cursor (needs a language server — add one with <code>:LazyExtras</code>).", "<code>K</code> โชว์เอกสารของคำใต้เคอร์เซอร์ (ต้องมี language server — เพิ่มได้ใน <code>:LazyExtras</code>)"), set: { popup: { title: "hover", lines: ["class User < ApplicationRecord", "app/models/user.rb:1"] } } },
        { keys: "gd", say: L("<code>gd</code> = <b>g</b>o to <b>d</b>efinition.", "<code>gd</code> = ไปที่ definition (<b>g</b>o <b>d</b>efinition)"), set: ed(USER, [0, 6], P.user, { tabs: ["users_controller.rb", "user.rb"] }) },
        { keys: "<C-o>", say: L("<code>Ctrl+o</code> jumps back to where you were. (<code>Ctrl+i</code> goes forward.)", "<code>Ctrl+o</code> กระโดดกลับที่เดิม (<code>Ctrl+i</code> ไปข้างหน้า)"), set: ed(CTRL, [2, 12], P.ctrl, { tabs: ["users_controller.rb", "user.rb"] }) },
        { keys: "<Space>ca", say: L("<code>Space c a</code> = code actions (quick fixes). <code>Space c f</code> formats the file, <code>]d</code> jumps to the next error.", "<code>Space c a</code> = code action (แก้ด่วน) <code>Space c f</code> จัด format <code>]d</code> ไป error ถัดไป"), set: { popup: { title: "code actions", lines: ["1. Extract method", "2. Rename symbol"] } } },
        { keys: "<Esc>", say: L("Close it.", "ปิด"), set: { popup: null } }
      ]
    },
    {
      name: L("7 · git, terminal & plugins", "7 · git, terminal & ปลั๊กอิน"),
      init: ed(USER, [0, 0], P.user, { tabs: ["user.rb"] }),
      steps: [
        { keys: "<Space>gg", say: L("<code>Space g g</code> opens <b>lazygit</b> in a floating window (Omarchy ships it).", "<code>Space g g</code> เปิด <b>lazygit</b> ในหน้าต่างลอย (Omarchy ติดตั้งมาให้แล้ว)"), set: { popup: { title: "lazygit", lines: ["Files     M app/models/user.rb", "Branch    main ↑1", "space stage · c commit · P push · q quit"] } } },
        { keys: "q", say: L("<code>q</code> closes lazygit.", "<code>q</code> ปิด lazygit"), set: { popup: null } },
        { keys: "<C-/>", say: L("<code>Ctrl+/</code> toggles a terminal inside Neovim.", "<code>Ctrl+/</code> เปิด/ปิด terminal ใน Neovim"), set: { popup: { title: "terminal", lines: ["~/blog ❯ bin/rails test", "4 runs, 6 assertions, 0 failures"] } } },
        { keys: "<C-/>", say: L("Same key hides it — it keeps running in the background.", "ปุ่มเดิมซ่อน — terminal ยังรันอยู่เบื้องหลัง"), set: { popup: null } },
        { keys: "<Space>l", say: L("<code>Space l</code> opens <b>Lazy</b>, the plugin manager. <code>U</code> updates plugins.", "<code>Space l</code> เปิด <b>Lazy</b> ตัวจัดการปลั๊กอิน <code>U</code> อัปเดตปลั๊กอิน"), set: { popup: { title: "lazy.nvim", lines: ["Total: 40 plugins  Loaded: 32", "● LazyVim  ● snacks.nvim  ● blink.cmp  ● tokyonight.nvim", "U update · S sync · q close"] } } },
        { keys: "q", say: L("Close.", "ปิด"), set: { popup: null } },
        { keys: ":LazyExtras<CR>", say: L("<code>:LazyExtras</code> turns on language packs. Move to one and press <code>x</code>. Restart Neovim after.", "<code>:LazyExtras</code> เปิดชุดภาษา เลื่อนไปที่ตัวที่ต้องการแล้วกด <code>x</code> แล้วรีสตาร์ท Neovim"), set: { popup: { title: "LazyExtras", lines: ["○ lang.ruby        ○ lang.typescript", "○ lang.python      ○ lang.go", "○ formatting.prettier", "x toggle · q close"] } } },
        { keys: "q", say: L("Done! That's the Omarchy daily loop: <code>Space Space</code>, <code>Space /</code>, <code>Space e</code>, <code>H</code>/<code>L</code>, <code>gd</code>, <code>Space g g</code>.", "เสร็จ! นี่คือ loop ประจำวันแบบ Omarchy: <code>Space Space</code> <code>Space /</code> <code>Space e</code> <code>H</code>/<code>L</code> <code>gd</code> <code>Space g g</code>"), set: { popup: null } }
      ]
    }
  ];

  window.NvimTrainer({
    lessons: LESSONS,
    files: FILES,
    storeKey: "nv-omarchy-done",
    prompt: "~/blog ❯ ",
    fin: L("You finished every Omarchy lesson. Open a real project with <code>nvim .</code> and keep the cheatsheet below handy.", "จบทุกบทแล้ว เปิดโปรเจกต์จริงด้วย <code>nvim .</code> แล้วเก็บ cheatsheet ด้านล่างไว้ดู")
  });
})();
