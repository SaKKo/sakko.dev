// t04-neovim: guided Neovim trainer — scripted lessons, simulated editor snapshots, shared TypingCore keyboard
(() => {
  const C = window.TypingCore;
  if (!C) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- sample project ----------
  const APP = ["class User", "  def greet", '    puts "hi"', "  end", "end"];
  const USER = ["class User < ApplicationRecord", "  has_many :posts", "  validates :email, presence: true", "end"];
  const POST = ["class Post < ApplicationRecord", "  belongs_to :user", "end"];
  const DIR = (path, items) => ['" netrw: ' + path, "../", "./", ...items];
  const ROOT = DIR("~/blog/", ["app/", "config/", "db/", "Gemfile", "README.md"]);
  const APPD = DIR("~/blog/app/", ["controllers/", "models/", "views/"]);
  const MODELS = DIR("~/blog/app/models/", ["application_record.rb", "post.rb", "user.rb"]);
  const FILES = ["app/models/user.rb", "app/models/post.rb", "app/controllers/users_controller.rb", "config/routes.rb", "Gemfile"];

  const ed = (buf, cur, extra) => Object.assign({ view: "editor", buf, cur, mode: "N" }, extra || {});
  const repl = (buf, i, line) => buf.map((l, j) => (j === i ? line : l));

  // Each step: keys (vim notation), say (html), set (state after the step).
  const LESSONS = [
    {
      name: "1 · open & quit",
      init: { view: "shell", file: "app.rb" },
      steps: [
        { keys: "nvim app.rb<CR>", say: "You start in the terminal. Open a file with <code>nvim app.rb</code> and press Enter.", set: ed(APP, [0, 0]) },
        { keys: ":q<CR>", say: "Neovim opens in <b>NORMAL</b> mode — keys are commands, not text. Type <code>:</code> to start a command, <code>q</code> to quit, Enter to run it.", set: { view: "shell" } },
        { keys: "nvim app.rb<CR>", say: "Back in the shell. Open it again.", set: ed(APP, [0, 0]) },
        { keys: ":w<CR>", say: "<code>:w</code> writes (saves) the file.", set: { msg: '"app.rb" 5L written' } },
        { keys: ":q!<CR>", say: "<code>:q!</code> quits and throws away unsaved changes. Use it when you messed up and want out.", set: { view: "shell" } },
        { keys: "nvim app.rb<CR>", say: "One more time…", set: ed(APP, [0, 0]) },
        { keys: ":wq<CR>", say: "<code>:wq</code> saves and quits in one go. That's the whole escape plan: <code>:w</code> <code>:q</code> <code>:wq</code> <code>:q!</code>.", set: { view: "shell" } }
      ]
    },
    {
      name: "2 · insert mode",
      init: ed(APP, [0, 0], { file: "app.rb" }),
      steps: [
        { keys: "A", say: "<code>A</code> = <b>A</b>ppend at the end of the line. You are now in <b>INSERT</b> mode.", set: { mode: "I", cur: [0, 10] } },
        { keys: " # model<Esc>", say: "Type the text, then press <code>Esc</code> to go back to NORMAL mode. Always return to NORMAL when you stop typing.", set: { mode: "N", buf: repl(APP, 0, "class User # model"), cur: [0, 17] } },
        { keys: "o", say: "<code>o</code> opens a new line <b>below</b> and enters INSERT. (<code>O</code> opens one above.)", set: { mode: "I", buf: ["class User # model", "", ...APP.slice(1)], cur: [1, 0] } },
        { keys: "  # comment<Esc>", say: "Type a comment and <code>Esc</code>.", set: { mode: "N", buf: ["class User # model", "  # comment", ...APP.slice(1)], cur: [1, 10] } },
        { keys: "u", say: "<code>u</code> = undo. The whole insert disappears in one step.", set: { buf: repl(APP, 0, "class User # model"), cur: [1, 0] } },
        { keys: "I", say: "<code>I</code> inserts at the first non-blank character of the line.", set: { mode: "I", cur: [1, 2] } },
        { keys: "# <Esc>", say: "Comment out the line.", set: { mode: "N", buf: ["class User # model", "  # def greet", ...APP.slice(2)], cur: [1, 3] } },
        { keys: "u", say: "Undo again. Recap: <code>i</code> before cursor, <code>a</code> after, <code>I</code>/<code>A</code> line start/end, <code>o</code>/<code>O</code> new line.", set: { buf: repl(APP, 0, "class User # model"), cur: [1, 2] } }
      ]
    },
    {
      name: "3 · moving around",
      init: ed(APP, [0, 0], { file: "app.rb" }),
      steps: [
        { keys: "j", say: "Hands stay on the home row. <code>j</code> moves down (it looks like a down arrow).", set: { cur: [1, 0] } },
        { keys: "j", say: "Down again.", set: { cur: [2, 0] } },
        { keys: "k", say: "<code>k</code> moves up.", set: { cur: [1, 0] } },
        { keys: "l", say: "<code>l</code> moves right…", set: { cur: [1, 1] } },
        { keys: "h", say: "…and <code>h</code> left. hjkl: your arrow keys.", set: { cur: [1, 0] } },
        { keys: "w", say: "Faster: <code>w</code> jumps to the next <b>w</b>ord.", set: { cur: [1, 2] } },
        { keys: "w", say: "Again.", set: { cur: [1, 6] } },
        { keys: "b", say: "<code>b</code> jumps <b>b</b>ack a word.", set: { cur: [1, 2] } },
        { keys: "e", say: "<code>e</code> jumps to the <b>e</b>nd of the word.", set: { cur: [1, 4] } },
        { keys: "$", say: "<code>$</code> goes to the end of the line.", set: { cur: [1, 10] } },
        { keys: "0", say: "<code>0</code> goes to column zero.", set: { cur: [1, 0] } },
        { keys: "^", say: "<code>^</code> goes to the first non-blank character.", set: { cur: [1, 2] } },
        { keys: "G", say: "<code>G</code> jumps to the last line of the file.", set: { cur: [4, 0] } },
        { keys: "gg", say: "<code>gg</code> jumps to the top.", set: { cur: [0, 0] } },
        { keys: "3j", say: "Put a count before a motion: <code>3j</code> = down 3 lines.", set: { cur: [3, 0] } },
        { keys: ":1<CR>", say: "<code>:1</code> (any number) jumps to that line — handy with error messages like <code>app.rb:42</code>.", set: { cur: [0, 0] } }
      ]
    },
    {
      name: "4 · editing",
      init: ed(APP, [0, 0], { file: "app.rb" }),
      steps: [
        { keys: "w", say: "Move to the word <code>User</code>.", set: { cur: [0, 6] } },
        { keys: "cw", say: "<code>c</code> = change, <code>w</code> = word. Operator + motion: delete the word and enter INSERT.", set: { mode: "I", buf: repl(APP, 0, "class "), cur: [0, 6] } },
        { keys: "Member<Esc>", say: "Type the new name and <code>Esc</code>.", set: { mode: "N", buf: repl(APP, 0, "class Member"), cur: [0, 11] } },
        { keys: "j", say: "Down a line.", set: { cur: [1, 10] } },
        { keys: "x", say: "<code>x</code> deletes the character under the cursor.", set: { buf: ["class Member", "  def gree", ...APP.slice(2)], cur: [1, 9] } },
        { keys: "u", say: "Undo it.", set: { buf: repl(APP, 0, "class Member"), cur: [1, 10] } },
        { keys: "dd", say: "<code>dd</code> deletes (cuts) the whole line.", set: { buf: ["class Member", ...APP.slice(2)], cur: [1, 4] } },
        { keys: "P", say: "<code>P</code> pastes it back <b>above</b> the cursor. dd + p/P = cut & paste lines.", set: { buf: repl(APP, 0, "class Member"), cur: [1, 2] } },
        { keys: "yy", say: "<code>yy</code> yanks (copies) the line.", set: { msg: "1 line yanked" } },
        { keys: "p", say: "<code>p</code> pastes below.", set: { buf: ["class Member", "  def greet", "  def greet", ...APP.slice(2)], cur: [2, 2] } },
        { keys: "u", say: "Undo.", set: { buf: repl(APP, 0, "class Member"), cur: [1, 2] } },
        { keys: "dw", say: "<code>dw</code> deletes a word. Same grammar as <code>cw</code>: <i>operator</i> + <i>motion</i>.", set: { buf: ["class Member", "  greet", ...APP.slice(2)], cur: [1, 2] } },
        { keys: ".", say: "<code>.</code> repeats the last change. Very powerful.", set: { buf: ["class Member", "  ", ...APP.slice(2)], cur: [1, 1] } },
        { keys: "u", say: "Undo…", set: { buf: ["class Member", "  greet", ...APP.slice(2)], cur: [1, 2] } },
        { keys: "u", say: "…undo…", set: { buf: repl(APP, 0, "class Member"), cur: [1, 2] } },
        { keys: "<C-r>", say: "<code>Ctrl+r</code> redoes.", set: { buf: ["class Member", "  greet", ...APP.slice(2)], cur: [1, 2] } }
      ]
    },
    {
      name: "5 · search & jump",
      init: ed(APP, [0, 0], { file: "app.rb" }),
      steps: [
        { keys: "/greet<CR>", say: "<code>/</code> searches forward. Type a word and Enter — the fastest way to move far.", set: { cur: [1, 6] } },
        { keys: "/end<CR>", say: "Search for <code>end</code>.", set: { cur: [3, 2] } },
        { keys: "n", say: "<code>n</code> = next match.", set: { cur: [4, 0] } },
        { keys: "N", say: "<code>N</code> = previous match.", set: { cur: [3, 2] } },
        { keys: "gg", say: "Back to the top.", set: { cur: [0, 0] } },
        { keys: "fU", say: "<code>f</code> + char jumps to that character on the current line.", set: { cur: [0, 6] } },
        { keys: "/hi<CR>", say: "Search for <code>hi</code>.", set: { cur: [2, 10] } },
        { keys: 'ci"', say: '<code>ci"</code> = change <b>inside</b> quotes. Works with <code>( { [ \'</code> too, and <code>diw</code> deletes inside a word.', set: { mode: "I", buf: repl(APP, 2, '    puts ""'), cur: [2, 10] } },
        { keys: "hello<Esc>", say: "Type the new string and <code>Esc</code>.", set: { mode: "N", buf: repl(APP, 2, '    puts "hello"'), cur: [2, 14] } }
      ]
    },
    {
      name: "6 · file explorer",
      init: ed(APP, [0, 0], { file: "app.rb" }),
      steps: [
        { keys: ":Ex<CR>", say: "<code>:Ex</code> opens <b>netrw</b>, the file explorer built into Neovim.", set: { view: "explorer", list: ROOT, lcur: 3, file: "~/blog/" } },
        { keys: "j", say: "Move with <code>j</code>/<code>k</code> like in any buffer.", set: { lcur: 4 } },
        { keys: "k", say: "Back up to <code>app/</code>.", set: { lcur: 3 } },
        { keys: "<CR>", say: "Enter opens a folder.", set: { list: APPD, lcur: 3, file: "~/blog/app/" } },
        { keys: "/mod<CR>", say: "Big folder? Don't scroll — search: <code>/mod</code> jumps to <code>models/</code>.", set: { lcur: 4 } },
        { keys: "<CR>", say: "Open it.", set: { list: MODELS, lcur: 3, file: "~/blog/app/models/" } },
        { keys: "/user<CR>", say: "Jump straight to the file name with <code>/user</code>.", set: { lcur: 5 } },
        { keys: "<CR>", say: "Enter opens the file.", set: ed(USER, [0, 0], { file: "app/models/user.rb" }) },
        { keys: ":Ex<CR>", say: "<code>:Ex</code> again opens the explorer in the current file's folder.", set: { view: "explorer", list: MODELS, lcur: 5, file: "~/blog/app/models/" } },
        { keys: "-", say: "<code>-</code> goes up one folder.", set: { list: APPD, lcur: 4, file: "~/blog/app/" } },
        { keys: "<CR>", say: "And back in. (<code>%</code> creates a file, <code>d</code> a directory, <code>D</code> deletes, <code>R</code> renames.)", set: { list: MODELS, lcur: 3, file: "~/blog/app/models/" } }
      ]
    },
    {
      name: "7 · jump to files fast",
      init: ed(USER, [0, 0], { file: "app/models/user.rb" }),
      steps: [
        { keys: ":e app/models/post.rb<CR>", say: "Know the path? <code>:e path</code> opens it directly. (In real Neovim, <code>Tab</code> completes paths.)", set: ed(POST, [0, 0], { file: "app/models/post.rb" }) },
        { keys: ":b#<CR>", say: "<code>:b#</code> flips back to the previous file (shortcut: <code>Ctrl+^</code>).", set: ed(USER, [0, 0], { file: "app/models/user.rb" }) },
        { keys: ":ls<CR>", say: "<code>:ls</code> lists open buffers. <code>:b 2</code> or <code>:b post</code> switches to one.", set: { msg: '  1 %a  "app/models/user.rb"   2 #  "app/models/post.rb"' } },
        { keys: ":b post<CR>", say: "<code>:b</code> + part of a name switches buffers.", set: ed(POST, [0, 0], { file: "app/models/post.rb" }) },
        { keys: "<Space>ff", say: "With a fuzzy finder plugin (Telescope / LazyVim), <code>Space f f</code> finds any file in the project. Space is the usual <i>leader</i> key.", set: { view: "finder", query: "" } },
        { keys: "rout", live: "query", say: "Type a few letters of the name — they don't have to be contiguous.", set: { query: "rout" } },
        { keys: "<CR>", say: "Enter opens the top match. That's how pros move: <code>Space f f</code>, a few letters, Enter.", set: ed(["Rails.application.routes.draw do", "  resources :users", "  resources :posts", "end"], [0, 0], { file: "config/routes.rb" }) }
      ]
    }
  ];

  // ---------- Thai copy (same order as LESSONS / steps) ----------
  const TH = document.documentElement.lang === "th";
  const TH_LESSONS = [
    ["1 · เปิด & ออก", [
      "เริ่มจากเทอร์มินัล เปิดไฟล์ด้วย <code>nvim app.rb</code> แล้วกด Enter",
      "Neovim เปิดมาในโหมด <b>NORMAL</b> — ปุ่มที่กดคือคำสั่ง ไม่ใช่ตัวอักษร พิมพ์ <code>:</code> เพื่อเริ่มคำสั่ง <code>q</code> คือออก แล้ว Enter",
      "กลับมาที่ shell แล้ว เปิดอีกรอบ",
      "<code>:w</code> คือบันทึกไฟล์ (write)",
      "<code>:q!</code> ออกโดยทิ้งสิ่งที่แก้ไว้ทั้งหมด ใช้ตอนแก้พังแล้วอยากหนี",
      "อีกรอบ…",
      "<code>:wq</code> บันทึกแล้วออกในทีเดียว จำแค่นี้พอ: <code>:w</code> <code>:q</code> <code>:wq</code> <code>:q!</code>"
    ]],
    ["2 · โหมดพิมพ์ (insert)", [
      "<code>A</code> = <b>A</b>ppend ต่อท้ายบรรทัด ตอนนี้อยู่ในโหมด <b>INSERT</b> แล้ว",
      "พิมพ์ข้อความ แล้วกด <code>Esc</code> กลับโหมด NORMAL — พิมพ์เสร็จต้องกลับ NORMAL เสมอ",
      "<code>o</code> เปิดบรรทัดใหม่ <b>ด้านล่าง</b> และเข้า INSERT (<code>O</code> เปิดด้านบน)",
      "พิมพ์คอมเมนต์แล้ว <code>Esc</code>",
      "<code>u</code> = undo ที่พิมพ์ไปหายในทีเดียว",
      "<code>I</code> พิมพ์ที่ตัวอักษรแรกของบรรทัด (ข้ามช่องว่าง)",
      "คอมเมนต์บรรทัดนี้ทิ้ง",
      "undo อีกที สรุป: <code>i</code> ก่อนเคอร์เซอร์ <code>a</code> หลัง <code>I</code>/<code>A</code> ต้น/ท้ายบรรทัด <code>o</code>/<code>O</code> บรรทัดใหม่"
    ]],
    ["3 · เคลื่อนที่", [
      "มือวางที่ home row ตลอด <code>j</code> ลงล่าง (หน้าตาเหมือนลูกศรชี้ลง)",
      "ลงอีก",
      "<code>k</code> ขึ้นบน",
      "<code>l</code> ไปขวา…",
      "…<code>h</code> ไปซ้าย hjkl คือปุ่มลูกศรของเรา",
      "เร็วขึ้น: <code>w</code> กระโดดไปคำถัดไป (<b>w</b>ord)",
      "อีกครั้ง",
      "<code>b</code> ถอยกลับหนึ่งคำ (<b>b</b>ack)",
      "<code>e</code> ไปท้ายคำ (<b>e</b>nd)",
      "<code>$</code> ไปท้ายบรรทัด",
      "<code>0</code> ไปคอลัมน์แรกสุด",
      "<code>^</code> ไปตัวอักษรแรกที่ไม่ใช่ช่องว่าง",
      "<code>G</code> ไปบรรทัดสุดท้ายของไฟล์",
      "<code>gg</code> กลับขึ้นบนสุด",
      "ใส่ตัวเลขนำหน้าได้: <code>3j</code> = ลง 3 บรรทัด",
      "<code>:1</code> (เลขอะไรก็ได้) ไปบรรทัดนั้น — มีประโยชน์มากตอนเจอ error แบบ <code>app.rb:42</code>"
    ]],
    ["4 · แก้ไข", [
      "ไปที่คำว่า <code>User</code>",
      "<code>c</code> = change, <code>w</code> = word คือ operator + motion: ลบคำแล้วเข้า INSERT",
      "พิมพ์ชื่อใหม่แล้ว <code>Esc</code>",
      "ลงหนึ่งบรรทัด",
      "<code>x</code> ลบตัวอักษรใต้เคอร์เซอร์",
      "undo",
      "<code>dd</code> ลบ (ตัด) ทั้งบรรทัด",
      "<code>P</code> วางกลับ <b>เหนือ</b> เคอร์เซอร์ dd + p/P = ตัดแปะบรรทัด",
      "<code>yy</code> คัดลอก (yank) บรรทัด",
      "<code>p</code> วางด้านล่าง",
      "undo",
      "<code>dw</code> ลบหนึ่งคำ ไวยากรณ์เดียวกับ <code>cw</code>: <i>operator</i> + <i>motion</i>",
      "<code>.</code> ทำซ้ำการแก้ล่าสุด ทรงพลังมาก",
      "undo…",
      "…undo…",
      "<code>Ctrl+r</code> คือ redo"
    ]],
    ["5 · ค้นหา & กระโดด", [
      "<code>/</code> ค้นหาไปข้างหน้า พิมพ์คำแล้ว Enter — วิธีที่เร็วที่สุดในการไปไกลๆ",
      "ค้นหา <code>end</code>",
      "<code>n</code> = ผลถัดไป",
      "<code>N</code> = ผลก่อนหน้า",
      "กลับขึ้นบนสุด",
      "<code>f</code> + ตัวอักษร กระโดดไปตัวนั้นในบรรทัดเดียวกัน",
      "ค้นหา <code>hi</code>",
      "<code>ci\"</code> = เปลี่ยน <b>ข้างใน</b> เครื่องหมายคำพูด ใช้กับ <code>( { [ '</code> ได้ด้วย และ <code>diw</code> ลบทั้งคำ",
      "พิมพ์ข้อความใหม่แล้ว <code>Esc</code>"
    ]],
    ["6 · file explorer", [
      "<code>:Ex</code> เปิด <b>netrw</b> ตัว file explorer ที่มากับ Neovim",
      "เลื่อนด้วย <code>j</code>/<code>k</code> เหมือน buffer ปกติ",
      "กลับขึ้นไปที่ <code>app/</code>",
      "Enter เปิดโฟลเดอร์",
      "โฟลเดอร์ใหญ่? อย่าเลื่อนหา — ค้นเลย: <code>/mod</code> กระโดดไป <code>models/</code>",
      "เปิดเลย",
      "กระโดดไปที่ชื่อไฟล์ด้วย <code>/user</code>",
      "Enter เปิดไฟล์",
      "<code>:Ex</code> อีกครั้งจะเปิด explorer ในโฟลเดอร์ของไฟล์ปัจจุบัน",
      "<code>-</code> ขึ้นไปหนึ่งโฟลเดอร์",
      "แล้วเข้ากลับ (<code>%</code> สร้างไฟล์ <code>d</code> สร้างโฟลเดอร์ <code>D</code> ลบ <code>R</code> เปลี่ยนชื่อ)"
    ]],
    ["7 · กระโดดไปไฟล์เร็วๆ", [
      "รู้ path อยู่แล้ว? <code>:e path</code> เปิดได้เลย (ใน Neovim จริงกด <code>Tab</code> ช่วยเติม path)",
      "<code>:b#</code> สลับกลับไฟล์ก่อนหน้า (ทางลัด: <code>Ctrl+^</code>)",
      "<code>:ls</code> ดู buffer ที่เปิดอยู่ <code>:b 2</code> หรือ <code>:b post</code> สลับไปได้",
      "<code>:b</code> + บางส่วนของชื่อ เพื่อสลับ buffer",
      "ถ้ามีปลั๊กอิน fuzzy finder (Telescope / LazyVim) <code>Space f f</code> หาไฟล์ไหนก็ได้ในโปรเจกต์ Space คือ <i>leader</i> key ที่นิยมใช้",
      "พิมพ์บางตัวอักษรของชื่อ — ไม่ต้องติดกันก็ได้",
      "Enter เปิดผลแรก โปรเขาเปิดไฟล์กันแบบนี้: <code>Space f f</code> พิมพ์นิดหน่อย Enter"
    ]]
  ];
  if (TH) LESSONS.forEach((l, i) => { l.name = TH_LESSONS[i][0]; l.steps.forEach((s, j) => { s.say = TH_LESSONS[i][1][j]; }); });
  const T = TH
    ? { type: "พิมพ์: ", done: "✓ จบบทนี้แล้ว", next: "ต่อ", fin: "จบทุกบทแล้ว — ไปใช้จริงเลย: <code>nvim .</code>", step: "ขั้น" }
    : { type: "type: ", done: "✓ lesson complete.", next: "next", fin: "You finished every lesson — now go use it for real: <code>nvim .</code>", step: "step" };

  // ---------- key notation ----------
  function parse(keys) {
    const out = [];
    for (let i = 0; i < keys.length; i++) {
      if (keys[i] === "<") {
        const j = keys.indexOf(">", i);
        if (j > i) { out.push(keys.slice(i, j + 1)); i = j; continue; }
      }
      out.push(keys[i]);
    }
    return out;
  }
  const LABEL = { "<CR>": "Enter", "<Esc>": "Esc", "<Space>": "Space", "<C-r>": "Ctrl+r", " ": "␣" };
  const label = t => LABEL[t] || t;

  function matches(tok, e) {
    if (tok === "<CR>") return e.key === "Enter";
    if (tok === "<Esc>") return e.key === "Escape" || (e.ctrlKey && e.key === "[");
    if (tok === "<Space>") return e.key === " ";
    const m = /^<C-(.)>$/.exec(tok);
    if (m) return e.ctrlKey && e.key.toLowerCase() === m[1];
    return !e.ctrlKey && !e.metaKey && e.key === tok;
  }

  // ---------- state ----------
  let li = 0, si = 0, ti = 0, state = {}, done = new Set(), soundOn = false;
  try { done = new Set(JSON.parse(localStorage.getItem("nv-done") || "[]")); } catch (e) {}

  const lessonsEl = $("nv-lessons"), screen = $("nv-screen"), kbHost = $("nv-kb"), arena = $("nv-arena");
  C.renderKeyboard(kbHost);

  function startLesson(i) {
    li = i; si = 0; ti = 0;
    state = Object.assign({ view: "editor", buf: [], cur: [0, 0], mode: "N", file: "", msg: "" }, LESSONS[i].init);
    $("nv-done").innerHTML = "";
    render();
  }

  function step() { return LESSONS[li].steps[si]; }

  function advance() {
    const s = step();
    state.msg = "";
    Object.assign(state, s.set);
    si++; ti = 0;
    if (soundOn) C.AudioFX.lineComplete();
    if (si >= LESSONS[li].steps.length) {
      done.add(li);
      try { localStorage.setItem("nv-done", JSON.stringify([...done])); } catch (e) {}
      const next = li + 1 < LESSONS.length;
      $("nv-done").innerHTML = `<div class="nv-done">${T.done} ${next ? `<button type="button" class="ty-chip on" id="nv-next">${T.next}: ${esc(LESSONS[li + 1].name)} ▶</button>` : T.fin}</div>`;
      const nb = $("nv-next");
      if (nb) nb.onclick = () => { startLesson(li + 1); screen.focus(); };
    }
    render();
  }

  // ---------- rendering ----------
  function lineHtml(no, text, curCol, cls, bar) {
    let tx;
    if (curCol == null) tx = esc(text) || " ";
    else {
      const ch = text[curCol] || " ";
      tx = esc(text.slice(0, curCol)) + `<span class="nv-cur${bar ? " bar" : ""}">${esc(ch)}</span>` + esc(text.slice(curCol + 1));
    }
    return `<div class="nv-ln ${cls || ""}"><span class="no">${no}</span><span class="tx">${tx}</span></div>`;
  }

  function render() {
    lessonsEl.innerHTML = LESSONS.map((l, i) =>
      `<button type="button" role="tab" data-i="${i}" class="${i === li ? "on" : ""} ${done.has(i) ? "done" : ""}">${esc(l.name)}</button>`).join("");

    const s = step();
    const toks = s ? parse(s.keys) : [];
    const typed = toks.slice(0, ti).filter(t => t[0] !== "<" || t === "<Space>").map(t => (t === "<Space>" ? " " : t)).join("");
    const live = s && (s.live || (state.view === "shell" ? "shell" : /^[:/]/.test(s.keys) ? "cmd" : state.mode === "I" ? "insert" : ""));

    $("nv-say").innerHTML = s ? s.say : "";
    $("nv-step").textContent = `${LESSONS[li].name} · ${T.step} ${Math.min(si + 1, LESSONS[li].steps.length)}/${LESSONS[li].steps.length}`;
    $("nv-keys").innerHTML = s ? T.type + toks.map((t, i) => `<span class="nv-k ${i < ti ? "ok" : i === ti ? "next" : ""}">${esc(label(t))}</span>`).join("") : "";

    let body = "", mode = { N: "NORMAL", I: "INSERT" }[state.mode] || "NORMAL", modeCls = state.mode;
    let cmd = state.msg || "", pos = "", title = "nvim";
    if (state.view === "shell") {
      const out = ["guest@blog ~/blog $ " + (live === "shell" ? typed : "")];
      body = out.map(l => `<div class="nv-ln"><span class="tx">${esc(l)}<span class="nv-cur"> </span></span></div>`).join("");
      mode = "SHELL"; modeCls = "T"; title = "zsh";
    } else if (state.view === "explorer") {
      body = state.list.map((l, i) => {
        const cls = i === state.lcur ? "sel" : "";
        const t = l.endsWith("/") ? `<span class="nv-dir">${esc(l)}</span>` : esc(l);
        return `<div class="nv-ln ${cls}"><span class="no">${i + 1}</span><span class="tx">${i === state.lcur ? "<span class=\"nv-cur\">" + t + "</span>" : t}</span></div>`;
      }).join("");
      pos = `${state.lcur + 1}:1`; title = "netrw";
    } else if (state.view === "finder") {
      const q = live === "query" ? typed : state.query || "";
      const re = new RegExp(q.split("").map(c => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*"), "i");
      const hits = FILES.filter(f => re.test(f));
      body = `<div class="nv-finder"><div class="q">Find Files › ${esc(q)}<span class="nv-cur"> </span></div>` +
        (hits.map((f, i) => `<div class="nv-ln ${i === 0 ? "sel" : ""}"><span class="tx">&nbsp;${esc(f)}</span></div>`).join("") || `<div class="nv-ln"><span class="tx">&nbsp;no results</span></div>`) + "</div>";
      mode = "FIND"; modeCls = "T"; title = "telescope";
    } else {
      const [r, c] = state.cur;
      const buf = state.buf.slice();
      let cc = c;
      if (live === "insert") { buf[r] = buf[r].slice(0, c) + typed + buf[r].slice(c); cc = c + typed.length; }
      body = buf.map((l, i) => lineHtml(i + 1, l, i === r ? cc : null, i === r ? "cur" : "", state.mode === "I")).join("") +
        Array.from({ length: Math.max(0, 6 - buf.length) }, () => `<div class="nv-tilde">~</div>`).join("");
      pos = `${r + 1}:${cc + 1}`;
    }
    if (live === "cmd" && ti > 0) { cmd = typed; mode = "COMMAND"; modeCls = "C"; }
    if (state.mode === "I" && state.view === "editor") cmd = cmd || "-- INSERT --";

    $("nv-body").innerHTML = body;
    $("nv-mode").textContent = mode;
    $("nv-mode").className = "nv-mode " + modeCls;
    $("nv-file").textContent = state.view === "shell" ? "" : state.file || "";
    $("nv-pos").textContent = pos;
    $("nv-cmd").textContent = cmd;
    $("nv-title").textContent = title;
    highlight(toks[ti]);
  }

  function highlight(tok) {
    kbHost.querySelectorAll(".ty-key.target,.ty-key.shift-req").forEach(el => el.classList.remove("target", "shift-req"));
    const hint = $("nv-hint");
    if (!tok) { hint.textContent = ""; return; }
    const mark = (id, cls) => { const el = kbHost.querySelector(`[data-kid="${id}"]`); if (el) el.classList.add(cls); };
    const m = /^<C-(.)>$/.exec(tok);
    if (tok === "<CR>") { mark("Enter", "target"); hint.textContent = "[ Enter ] ← R-Pinky"; }
    else if (tok === "<Esc>") { mark("Backquote", "target"); hint.textContent = "[ Esc ] top-left key (many vim users remap Caps Lock → Esc) · or Ctrl+["; }
    else if (tok === "<Space>") { C.highlightChar(kbHost, " "); hint.textContent = "[ Space ] ← Thumb (leader key)"; }
    else if (m) { mark("ControlLeft", "shift-req"); C.highlightChar(kbHost, m[1]); mark("ControlLeft", "shift-req"); hint.textContent = `Ctrl + [ ${m[1]} ]`; }
    else { C.highlightChar(kbHost, tok); hint.textContent = C.describeStroke(tok); }
  }

  // ---------- input ----------
  function press(e) {
    const s = step();
    if (!s) return;
    if (["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key)) return;
    if (e.metaKey) return; // leave browser shortcuts alone
    e.preventDefault();
    const toks = parse(s.keys);
    if (matches(toks[ti], e)) {
      ti++;
      if (soundOn) C.AudioFX.click(ti);
      if (ti >= toks.length) advance(); else render();
    } else {
      if (soundOn) C.AudioFX.error();
      const nk = $("nv-keys").querySelector(".nv-k.next");
      if (nk) { nk.classList.add("bad"); setTimeout(() => nk.classList.remove("bad"), 250); }
      if (e.key.length === 1) C.flashWrongKey(kbHost, e.key);
    }
  }

  screen.addEventListener("keydown", press);
  screen.addEventListener("focus", () => { arena.classList.add("focused"); $("nv-dot").className = "ty-hdr-dot live"; });
  screen.addEventListener("blur", () => { arena.classList.remove("focused"); $("nv-dot").className = "ty-hdr-dot idle"; });
  kbHost.addEventListener("mousedown", e => e.preventDefault());
  kbHost.addEventListener("click", e => { // on-screen keyboard for touch devices
    const b = e.target.closest("[data-kid]");
    if (!b) return;
    const k = C.ID_MAP.get(b.dataset.kid);
    const key = b.dataset.kid === "Enter" ? "Enter" : b.dataset.kid === "Backquote" ? "Escape" : b.dataset.kid === "Space" ? " " : k && !k.mod ? k.p : null;
    if (key) press({ key, preventDefault() {}, ctrlKey: false, metaKey: false });
  });
  lessonsEl.addEventListener("click", e => {
    const b = e.target.closest("[data-i]");
    if (b) { startLesson(+b.dataset.i); screen.focus(); }
  });
  $("nv-btn-reset").onclick = () => { startLesson(li); screen.focus(); };
  $("nv-btn-skip").onclick = () => { if (step()) advance(); screen.focus(); };
  $("nv-btn-kb").onclick = e => { const d = $("nv-kb-drawer"); d.hidden = !d.hidden; e.target.classList.toggle("on", !d.hidden); };
  $("nv-btn-sound").onclick = e => { soundOn = !soundOn; e.target.textContent = `[sound:${soundOn ? "on" : "off"}]`; e.target.classList.toggle("on", soundOn); };

  startLesson(0);
})();
