// Interactive simulators for s04-how-ssl-works (concept-only, zero math)
(() => {
  // ---------- Lab 1: HTTP vs HTTPS Wire Sniffer & MITM Simulator ----------
  const wireBox = $("#ssl-wire");
  if (wireBox) {
    const T = TH ? {
      wirePlain: "เห็นข้อความจริงทุกตัวอักษรบนสายสัญญาณ:",
      wireCipher: "เห็นแค่ไบต์เข้ารหัสที่อ่านไม่ออก (AES-GCM):",
      wireMitmRead: "ผู้โจมตีถอดรหัสอ่านได้หมด! เพราะเบราว์เซอร์เผลอสร้างอุโมงค์เข้ารหัสกับคีย์ปลอมของผู้โจมตีเอง:",
      tamperNote: "\n[ผู้โจมตีแอบแก้ข้อมูลกลางทางเป็น → ",
      resHttpPassive: "✗ ความลับรั่วไหล: เซิร์ฟเวอร์ได้รับคำขอปกติ แต่คนบน Wi-Fi เดียวกันแอบอ่านคุกกี้และข้อมูลโอนเงินได้ทั้งหมด",
      resHttpTamper: "✗ ข้อมูลถูกปลอมกลางทาง: เซิร์ฟเวอร์ได้รับยอดโอนที่ถูกแก้เป็นชื่อผู้โจมตีโดยไม่รู้ตัว เพราะ HTTP ไม่มีตราประทับตรวจการแก้ไข",
      resHttpImpostor: "✗ คุยผิดตัวปลอมเต็มๆ: ผู้โจมตีตอบหน้าเว็บปลอมกลับมาและขโมยคุกกี้ไปทันที",
      resNoCertPassive: "◐ กันคนดักฟังเฉยๆ ได้ แต่ยังไม่ปลอดภัยหากผู้โจมตีสวมรอยเป็นเซิร์ฟเวอร์เอง",
      resNoCertTamper: "✓ บล็อกการแก้ไขไบต์สุ่มกลางทางได้ (ตราประทับไม่ตรง) — แต่ถ้าผู้โจมตีสวมรอยตั้งแต่ต้นก็ยังโดนยึดอยู่ดี",
      resNoCertImpostor: "✗ โดนสวมรอย (MITM)! แม้ข้อมูลจะเข้ารหัส แต่เบราว์เซอร์ไม่ได้ตรวจใบรับรอง จึงส่งความลับเข้าอุโมงค์ของผู้โจมตีโดยตรง",
      resTlsPassive: "✓ ปลอดภัยครบ 3 ด้าน: ผู้โจมตีเห็นแค่ไบต์สุ่มที่อ่านไม่ออก คุกกี้และเนื้อหา JSON ปลอดภัยสมบูรณ์",
      resTlsTamper: "✓ ตรวจจับการแก้ไขได้ทันที! แม้ผู้โจมตีแก้ไบต์เข้ารหัสเพียง 1 บิต ตราประทับความถูกต้อง (Integrity Tag) จะฟ้องทันทีและ TLS ตัดการเชื่อมต่อก่อนที่ข้อมูลเสียจะถึงแอป",
      resTlsImpostor: "✓ สวมรอยไม่สำเร็จ! ผู้โจมตีไม่มี Private Key ของใบรับรองที่ CA เซ็นรับรองให้โดเมนนี้ เบราว์เซอร์จึงบล็อกด้วยหน้าคำเตือนสีแดงก่อนส่งคุกกี้หรือรหัสผ่านออกไป"
    } : {
      wirePlain: "Plaintext visible to every Wi-Fi / router hop:",
      wireCipher: "Encrypted bytes on the wire (unreadable noise):",
      wireMitmRead: "Attacker decrypts everything! You encrypted to the attacker's own key:",
      tamperNote: "\n[Attacker rewrites bytes in transit → ",
      resHttpPassive: "✗ Privacy lost: the server receives your request, but anyone on café Wi-Fi just copied your session cookie and payload.",
      resHttpTamper: "✗ Integrity lost: the server processes the attacker's modified transfer! Plain HTTP has no tamper seal.",
      resHttpImpostor: "✗ Identity lost: the attacker impersonates the server, steals your cookie, and replies with fake JSON.",
      resNoCertPassive: "◐ Stops passive snooping, yet wide open the moment an active attacker impersonates the server.",
      resNoCertTamper: "✓ Random bit-flips fail the integrity tag — but without checking a certificate, the attacker can just impersonate the server instead.",
      resNoCertImpostor: "✗ Encrypted to an impostor (MITM)! Encryption without verifying a CA certificate hands your secrets straight to the attacker.",
      resTlsPassive: "✓ Protected: Wi-Fi snoopers only see encrypted noise. Path, cookies, headers, and JSON stay private.",
      resTlsTamper: "✓ Tampering blocked! Flipping even 1 bit breaks the TLS integrity seal — the connection aborts immediately before bad data ever reaches Rails/Nginx.",
      resTlsImpostor: "✓ Impostor blocked! The attacker cannot produce a valid signature matching a CA-trusted certificate for this domain; the browser halts before sending any cookie."
    };

    let proto = "http", atk = "passive";
    const protoBtns = $$("[data-proto]", wireBox);
    const atkBtns = $$("[data-atk]", wireBox);
    const bodyIn = $("#wire-body", wireBox);
    const outWire = $("#wire-mid", wireBox);
    const outRes = $("#wire-res", wireBox);

    function fakeHex(s) {
      let h = 2166136261;
      const bytes = [];
      for (let i = 0; i < 28; i++) {
        const ch = s.charCodeAt(i % Math.max(s.length, 1)) || 65;
        h ^= ch + i * 31;
        h = Math.imul(h, 16777619) >>> 0;
        bytes.push((h & 0xff).toString(16).padStart(2, "0"));
      }
      return bytes.join(" ").replace(/((?:[0-9a-f]{2} ){7})/g, "$1\n").trim();
    }

    function renderWire() {
      const payload = bodyIn.value.trim() || '{"to":"alice","amount":500}';
      const reqText = `POST /api/transfer HTTP/1.1\nHost: api.example.com\nCookie: __Host-session=s9Kp2x...\n\n${payload}`;
      const tampered = payload.replace(/"alice"/g, '"mallory"').replace(/500/g, "99999");

      if (proto === "http") {
        let mid = `<span class="r">${esc(T.wirePlain)}</span>\n` + esc(reqText);
        if (atk === "tamper") mid += `<span class="r">${esc(T.tamperNote)}${esc(tampered)}]</span>`;
        outWire.innerHTML = mid;
        const msg = atk === "passive" ? T.resHttpPassive : atk === "tamper" ? T.resHttpTamper : T.resHttpImpostor;
        outRes.innerHTML = `<span class="r">${esc(msg)}</span>`;
      } else if (proto === "nocert") {
        if (atk === "impostor") {
          outWire.innerHTML = `<span class="r">${esc(T.wireMitmRead)}</span>\n` + esc(reqText);
          outRes.innerHTML = `<span class="r">${esc(T.resNoCertImpostor)}</span>`;
        } else {
          let mid = `<span class="y">${esc(T.wireCipher)}</span>\n` + esc(fakeHex(reqText));
          if (atk === "tamper") mid += `\n<span class="y">[1 byte modified → MAC seal mismatch]</span>`;
          outWire.innerHTML = mid;
          const msg = atk === "passive" ? T.resNoCertPassive : T.resNoCertTamper;
          outRes.innerHTML = `<span class="${atk === "passive" ? "y" : "g"}">${esc(msg)}</span>`;
        }
      } else {
        if (atk === "impostor") {
          outWire.innerHTML = `<span class="g">[TLS Handshake halted before HTTP request is ever sent]</span>\nServer sent untrusted cert → Browser refuses connection.`;
          outRes.innerHTML = `<span class="g">${esc(T.resTlsImpostor)}</span>`;
        } else {
          let mid = `<span class="g">${esc(T.wireCipher)}</span>\n` + esc(fakeHex(reqText));
          if (atk === "tamper") mid += `\n<span class="r">[Attacker flips ciphertext byte → TLS bad_record_mac alert!]</span>`;
          outWire.innerHTML = mid;
          const msg = atk === "passive" ? T.resTlsPassive : T.resTlsTamper;
          outRes.innerHTML = `<span class="g">${esc(msg)}</span>`;
        }
      }
    }

    protoBtns.forEach(b => b.addEventListener("click", () => {
      proto = b.dataset.proto;
      protoBtns.forEach(x => x.classList.toggle("on", x === b));
      renderWire();
    }));
    atkBtns.forEach(b => b.addEventListener("click", () => {
      atk = b.dataset.atk;
      atkBtns.forEach(x => x.classList.toggle("on", x === b));
      renderWire();
    }));
    bodyIn.addEventListener("input", renderWire);
    renderWire();
  }

  // ---------- Lab 2: Asymmetric vs Symmetric Key Role Explorer ----------
  const keyBox = $("#ssl-keys");
  if (keyBox) {
    const STAGES = TH ? [
      {
        badge: "จังหวะที่ 1 · พิสูจน์ตัวจริงของเซิร์ฟเวอร์ (Asymmetric)",
        browser: "ได้รับ <b>Public Key</b> ของเซิร์ฟเวอร์ (อยู่ใน <code>fullchain.pem</code>) → ใช้ตรวจลายเซ็นว่าคู่สนทนาคือตัวจริง",
        wire: "ส่งใบรับรองสาธารณะ + ลายเซ็นดิจิทัลผ่านสาย (ไม่มีการส่ง Private Key ออกมาเด็ดขาด)",
        server: "ใช้ <b>Private Key</b> (<code>privkey.pem</code> ที่เก็บลับเฉพาะในเครื่อง) เซ็นชื่อยืนยันว่าเป็นเจ้าของโดเมนตัวจริง",
        why: "ทำไมใช้กุญแจคู่ (Asymmetric) ตรงนี้: เพราะใครๆ ก็ตรวจลายเซ็นด้วย Public Key ได้ แต่มีแค่เซิร์ฟเวอร์ที่มี Private Key เท่านั้นที่เซ็นได้"
      },
      {
        badge: "จังหวะที่ 2 · สร้างคีย์ลับเฉพาะรอบนี้ (Ephemeral Key Exchange)",
        browser: "สุ่มส่วนผสมชั่วคราวของฝั่งเบราว์เซอร์ แล้วคำนวณได้ <b>Session Key สีเขียว</b> ที่ตรงกับเซิร์ฟเวอร์",
        wire: "แลกเฉพาะค่าสาธารณะชั่วคราว — คนดักฟังเห็นค่าบนสายครบทุกไบต์ แต่ประกอบเป็น Session Key ไม่ได้",
        server: "สุ่มส่วนผสมชั่วคราวของฝั่งเซิร์ฟเวอร์ แล้วได้ <b>Session Key สีเขียว</b> ตัวเดียวกันเป๊ะ",
        why: "ไม่ต้องส่งกุญแจบ้านข้ามห้องตรงๆ ทั้งสองฝั่งผสมคีย์ลับชุดเดียวกันสำเร็จโดยคนกลางไม่มีวันเดาออก"
      },
      {
        badge: "จังหวะที่ 3 · รับ-ส่งข้อมูล HTTP ด้วยความเร็วสูง (Symmetric)",
        browser: "ใช้ <b>Symmetric Session Key</b> ล็อกคำขอ <code>POST /login</code> และไขดู JSON ที่ตอบกลับ",
        wire: "ข้อมูลวิ่งเป็นก้อนเข้ารหัสพร้อมตราประทับกันแก้ไข (เร็วมากระดับกิกะบิตต่อวินาที)",
        server: "ใช้ <b>Symmetric Session Key</b> ตัวเดียวกันไขคำขอและล็อกข้อมูลตอบกลับ",
        why: "ทำไมสลับมาใช้กุญแจเดี่ยว (Symmetric): เพราะทำงานเร็วกว่ากุญแจคู่หลายร้อยเท่า รองรับ API, รูปภาพ และวิดีโอได้สบายโดยซีพียูไม่ทำงานหนัก"
      },
      {
        badge: "จังหวะที่ 4 · ปิดแท็บ / หากวันหน้า privkey.pem รั่วไหล (Forward Secrecy)",
        browser: "ลบทิ้ง <b>Session Key</b> ชั่วคราวทันทีที่จบรอบการเชื่อมต่อ",
        wire: "สมมติผู้โจมตีอัดทราฟฟิกวันนี้เก็บไว้ แล้วอีก 1 ปีข้างหน้าแฮกเอา <code>privkey.pem</code> ไปได้…",
        server: "ลบทิ้ง <b>Session Key</b> ชั่วคราวเช่นกัน — แม้ <code>privkey.pem</code> รั่วในอนาคต ก็<b>ถอดรหัสข้อมูลย้อนหลังไม่ได้</b>!",
        why: "นี่คือ Forward Secrecy ใน TLS 1.3: Private Key ของใบรับรองมีหน้าที่แค่ 'เซ็นยืนยันตัวตน' ตอนเริ่มคุย ไม่ได้ใช้เข้ารหัสข้อมูลโดยตรง"
      }
    ] : [
      {
        badge: "Moment 1 · Proving the server's identity (Asymmetric)",
        browser: "Receives the server's <b>Public Key</b> (inside <code>fullchain.pem</code>) and checks the server's signature.",
        wire: "Public certificate + handshake signature cross the network. <code>privkey.pem</code> NEVER leaves the server.",
        server: "Uses its secret <b>Private Key</b> (<code>privkey.pem</code>) to sign the handshake, proving it owns the domain.",
        why: "Why Asymmetric here: anyone in the world can verify the signature with the Public Key, while only the real server holds the Private Key to create it."
      },
      {
        badge: "Moment 2 · Agreeing on a throwaway session key (Key Exchange)",
        browser: "Generates a temporary one-tab key share and derives a fresh <b>Symmetric Session Key</b>.",
        wire: "Only public key shares cross the wire — an eavesdropper sees every packet yet cannot derive the shared key.",
        server: "Generates its own temporary key share and arrives at the exact same <b>Symmetric Session Key</b>.",
        why: "Both sides end up holding the same secret key without ever transmitting that key across the network."
      },
      {
        badge: "Moment 3 · Fast everyday HTTP traffic (Symmetric)",
        browser: "Locks <code>POST /login</code> and unlocks JSON responses using the shared <b>Symmetric Session Key</b>.",
        wire: "All URLs, cookies, headers, and bodies travel sealed with the Symmetric Session Key.",
        server: "Unlocks requests and locks responses with the exact same <b>Symmetric Session Key</b>.",
        why: "Why switch to Symmetric: symmetric encryption is hundreds of times faster and hardware-accelerated on modern CPUs."
      },
      {
        badge: "Moment 4 · Tab closes / What if privkey.pem leaks next year? (Forward Secrecy)",
        browser: "Destroys the temporary <b>Session Key</b> from memory when the session ends.",
        wire: "Attacker recorded all encrypted Wi-Fi traffic today and steals <code>privkey.pem</code> 6 months later…",
        server: "Also destroyed the temporary <b>Session Key</b> — past recorded traffic stays <b>completely unreadable</b>!",
        why: "That's Forward Secrecy (mandatory in TLS 1.3): the certificate's Private Key only signs identity, never encrypts traffic keys."
      }
    ];

    const btns = $$("[data-kstage]", keyBox);
    const badge = $("#ks-badge", keyBox);
    const bOut = $("#ks-browser", keyBox);
    const wOut = $("#ks-wire", keyBox);
    const sOut = $("#ks-server", keyBox);
    const whyOut = $("#ks-why", keyBox);

    function showStage(idx) {
      const st = STAGES[idx];
      btns.forEach((b, j) => b.classList.toggle("on", j === idx));
      badge.textContent = st.badge;
      bOut.innerHTML = st.browser;
      wOut.innerHTML = st.wire;
      sOut.innerHTML = st.server;
      whyOut.innerHTML = `<span class="g">★</span> ${st.why}`;
    }

    btns.forEach((b, idx) => b.addEventListener("click", () => showStage(idx)));
    showStage(0);
  }

  // ---------- Lab 3: Browser Certificate & Chain of Trust Inspector ----------
  const certBox = $("#ssl-cert");
  if (certBox) {
    const SCEN = TH ? [
      {
        url: "https://api.example.com",
        ok: true,
        bar: "🔒 https://api.example.com — การเชื่อมต่อปลอดภัย",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "ฝังมากับ OS / เบราว์เซอร์ (เชื่อถือตั้งแต่โรงงาน)"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "เซ็นรับรองโดย ISRG Root X1 (ส่งมาใน fullchain.pem)"],
          ["ok", "Leaf Cert: api.example.com", "SAN: api.example.com · อายุ: วันนี้อยู่ในช่วง 90 วัน"]
        ],
        checks: [
          ["ok", "1. ชื่อโดเมนตรงกัน: URL api.example.com ตรงกับ SAN ในใบรับรอง"],
          ["ok", "2. ยังไม่หมดอายุ: วันปัจจุบันอยู่ในช่วงเวลาที่อนุญาต"],
          ["ok", "3. ลายเซ็นถูกต้องครบทุกทอด: Leaf ← Intermediate ← Root"],
          ["ok", "4. Root CA อยู่ในรายชื่อที่เครื่องเชื่อถือ (OS Trust Store)"]
        ],
        verdict: "✓ ผ่านครบทุกข้อ! เบราว์เซอร์เปิดแม่กุญแจสีเขียวและเริ่มส่งคำขอ HTTP อย่างปลอดภัย"
      },
      {
        url: "https://billing.example.com",
        ok: false,
        bar: "⚠ ไม่ปลอดภัย — NET::ERR_CERT_COMMON_NAME_INVALID",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "ฝังมากับ OS / เบราว์เซอร์"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "เซ็นรับรองโดย ISRG Root X1"],
          ["bad", "Leaf Cert: api.example.com", "SAN มีแค่ api.example.com (ไม่มี billing.example.com!)"]
        ],
        checks: [
          ["bad", "1. ชื่อโดเมนไม่ตรง! เข้าเว็บ billing.example.com แต่ใบรับรองออกให้เฉพาะ api.example.com"],
          ["ok", "2. ยังไม่หมดอายุ"],
          ["ok", "3. ลายเซ็นของ CA ถูกต้อง"],
          ["ok", "4. Root CA เชื่อถือได้"]
        ],
        verdict: "✗ เบราว์เซอร์บล็อกทันที! ป้องกันไม่ให้ใครเอาใบรับรองจริงของโดเมนหนึ่งไปสวมรอยเป็นอีกโดเมนหนึ่ง (แก้โดยขอใบรับรองเพิ่ม หรือใช้ *.example.com)"
      },
      {
        url: "https://v1.api.example.com",
        ok: false,
        bar: "⚠ ไม่ปลอดภัย — SSL_ERROR_BAD_CERT_DOMAIN",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "ฝังมากับ OS / เบราว์เซอร์"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "เซ็นรับรองโดย ISRG Root X1"],
          ["bad", "Leaf Cert: *.example.com", "SAN: example.com, *.example.com (คลุมแค่ 1 ระดับ!)"]
        ],
        checks: [
          ["bad", "1. ชื่อโดเมนไม่ตรง! *.example.com แทนจุดได้แค่ระดับเดียว ไม่ครอบคลุม v1.api.example.com"],
          ["ok", "2. ยังไม่หมดอายุ"],
          ["ok", "3. ลายเซ็นของ CA ถูกต้อง"],
          ["ok", "4. Root CA เชื่อถือได้"]
        ],
        verdict: "✗ บล็อก! ถ้าต้องการใช้ v1.api.example.com ต้องขอใบรับรองระบุชื่อตรงๆ หรือขอ Wildcard แยกเป็น *.api.example.com"
      },
      {
        url: "https://api.example.com",
        ok: false,
        bar: "⚠ ไม่ปลอดภัย — NET::ERR_CERT_AUTHORITY_INVALID",
        chain: [
          ["bad", "Self-Signed: api.example.com", "เซ็นรับรองตัวเองด้วย openssl — ไม่มี CA ใดรู้จัก!"]
        ],
        checks: [
          ["ok", "1. ชื่อโดเมนระบุว่า api.example.com"],
          ["ok", "2. วันหมดอายุยังไม่เกิน"],
          ["ok", "3. เซ็นด้วยคีย์ของตัวเอง"],
          ["bad", "4. ไม่พบผู้ออกใบรับรองใน OS Trust Store! โจรบน Wi-Fi ก็เสกใบรับรองเซ็นเองชื่อ api.example.com ได้ใน 1 วินาที"]
        ],
        verdict: "✗ บล็อก! ใบรับรองที่เซ็นเอง (Self-signed) ใช้ทดสอบในเครื่องตัวเองได้เท่านั้น ห้ามนำขึ้น Production หรือสั่งปิดการตรวจ SSL ในโค้ด"
      },
      {
        url: "https://api.example.com",
        ok: false,
        bar: "⚠ ไม่ปลอดภัย — NET::ERR_CERT_DATE_INVALID",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "ฝังมากับ OS / เบราว์เซอร์"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "เซ็นรับรองโดย ISRG Root X1"],
          ["bad", "Leaf Cert: api.example.com (หมดอายุแล้ว)", "หมดอายุเมื่อ 4 วันที่แล้ว เพราะพอร์ต 80 ถูกปิดจนต่ออายุไม่สำเร็จ"]
        ],
        checks: [
          ["ok", "1. ชื่อโดเมนตรงกับ api.example.com"],
          ["bad", "2. ใบรับรองหมดอายุแล้ว! (เกินกำหนด 90 วัน)"],
          ["ok", "3. ลายเซ็นเดิมถูกต้อง"],
          ["ok", "4. Root CA เชื่อถือได้"]
        ],
        verdict: "✗ บล็อก! วันหมดอายุสั้นช่วยจำกัดความเสียหายหากคีย์เก่าหลุด และบังคับให้ระบบต่ออายุอัตโนมัติทำงานสม่ำเสมอ"
      },
      {
        url: "https://api.example.com (จาก curl / แอปมือถือ)",
        ok: false,
        bar: "✗ curl: (60) SSL certificate problem: unable to get local issuer certificate",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "มีอยู่ในเครื่องลูกข่ายอยู่แล้ว"],
          ["bad", "Intermediate CA: หายไป!", "Nginx เผลอชี้ไปที่ cert.pem แทนที่จะเป็น fullchain.pem"],
          ["ok", "Leaf Cert: api.example.com", "เซ็นโดย Let's Encrypt E6 แต่เครื่องลูกข่ายไม่รู้จัก E6 เพราะสะพานเชื่อมหาย!"]
        ],
        checks: [
          ["ok", "1. ชื่อโดเมนตรงกับ api.example.com"],
          ["ok", "2. ยังไม่หมดอายุ"],
          ["bad", "3. ต่อโซ่ความเชื่อถือไม่ติด! ไม่มีใบรับรอง Intermediate มาเชื่อมระหว่าง Leaf กับ Root"],
          ["ok", "4. เครื่องมี Root CA อยู่ แต่โยงไปไม่ถึง"]
        ],
        verdict: "✗ พังใน curl, แอปมือถือ และ Backend! แก้ได้ทันทีโดยเปลี่ยน Nginx ssl_certificate ให้ชี้ไปที่ fullchain.pem (ตามบท s03)"
      }
    ] : [
      {
        url: "https://api.example.com",
        ok: true,
        bar: "🔒 https://api.example.com — Connection is secure",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "Built into macOS / Windows / iOS / Android / Linux trust store"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "Signed by ISRG Root X1 (sent by Nginx inside fullchain.pem)"],
          ["ok", "Leaf Cert: api.example.com", "SAN: api.example.com · Valid: within 90-day window"]
        ],
        checks: [
          ["ok", "1. Hostname match: URL api.example.com matches certificate SAN"],
          ["ok", "2. Validity period: today falls between NotBefore and NotAfter"],
          ["ok", "3. Signatures intact: Leaf ← Intermediate ← Root"],
          ["ok", "4. Trusted anchor: ISRG Root X1 is in the OS Root Store"]
        ],
        verdict: "✓ All 4 checks pass! Browser completes the TLS handshake and sends the HTTP request."
      },
      {
        url: "https://billing.example.com",
        ok: false,
        bar: "⚠ Not Secure — NET::ERR_CERT_COMMON_NAME_INVALID",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "Built into OS / browser trust store"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "Signed by ISRG Root X1"],
          ["bad", "Leaf Cert: api.example.com", "SAN lists only api.example.com (not billing.example.com!)"]
        ],
        checks: [
          ["bad", "1. Hostname mismatch! Visiting billing.example.com, but cert only covers api.example.com"],
          ["ok", "2. Validity period: not expired"],
          ["ok", "3. CA signatures intact"],
          ["ok", "4. Trusted Root CA"]
        ],
        verdict: "✗ Blocked! Stops someone who owns evil.com (or another single subdomain) from reusing that valid cert on billing.example.com."
      },
      {
        url: "https://v1.api.example.com",
        ok: false,
        bar: "⚠ Not Secure — SSL_ERROR_BAD_CERT_DOMAIN",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "Built into OS / browser trust store"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "Signed by ISRG Root X1"],
          ["bad", "Leaf Cert: *.example.com", "SAN: example.com, *.example.com (single-level wildcard only)"]
        ],
        checks: [
          ["bad", "1. Hostname mismatch! *.example.com never crosses a second dot to match v1.api.example.com"],
          ["ok", "2. Validity period: not expired"],
          ["ok", "3. CA signatures intact"],
          ["ok", "4. Trusted Root CA"]
        ],
        verdict: "✗ Blocked! Either name v1.api.example.com explicitly or issue a certificate for *.api.example.com."
      },
      {
        url: "https://api.example.com",
        ok: false,
        bar: "⚠ Not Secure — NET::ERR_CERT_AUTHORITY_INVALID",
        chain: [
          ["bad", "Self-Signed: api.example.com", "Signed by its own private key — no trusted CA vouches for it!"]
        ],
        checks: [
          ["ok", "1. Hostname says api.example.com"],
          ["ok", "2. Dates look current"],
          ["ok", "3. Self-signature matches its own key"],
          ["bad", "4. Untrusted issuer! Anyone on café Wi-Fi can generate a self-signed cert claiming to be api.example.com in 1 second"]
        ],
        verdict: "✗ Blocked! Never disable SSL verification (verify_mode = VERIFY_NONE) in code to silence this — use a real CA like Let's Encrypt."
      },
      {
        url: "https://api.example.com",
        ok: false,
        bar: "⚠ Not Secure — NET::ERR_CERT_DATE_INVALID",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "Built into OS / browser trust store"],
          ["ok", "Intermediate CA: Let's Encrypt E6", "Signed by ISRG Root X1"],
          ["bad", "Leaf Cert: api.example.com (EXPIRED)", "Expired 4 days ago after port 80 was blocked during renewal"]
        ],
        checks: [
          ["ok", "1. Hostname matches api.example.com"],
          ["bad", "2. Expired! Current date is past NotAfter (90-day lifetime ended)"],
          ["ok", "3. CA signatures valid"],
          ["ok", "4. Trusted Root CA"]
        ],
        verdict: "✗ Blocked! Short lifetimes limit the blast radius of compromised certificates and keep automated renewal tested."
      },
      {
        url: "https://api.example.com (via curl / mobile app)",
        ok: false,
        bar: "✗ curl: (60) SSL certificate problem: unable to get local issuer certificate",
        chain: [
          ["ok", "Root CA: ISRG Root X1", "Present in client OS trust store"],
          ["bad", "Intermediate CA: MISSING!", "Nginx served cert.pem instead of fullchain.pem"],
          ["ok", "Leaf Cert: api.example.com", "Signed by Let's Encrypt E6 — but client doesn't have E6 to bridge to ISRG Root X1!"]
        ],
        checks: [
          ["ok", "1. Hostname matches api.example.com"],
          ["ok", "2. Validity period ok"],
          ["bad", "3. Broken chain! Missing the Intermediate CA bridge between Leaf and Root"],
          ["ok", "4. Root CA is trusted, but unreachable"]
        ],
        verdict: "✗ Fails in curl, Ruby, Node, and mobile apps! Always configure Nginx with fullchain.pem (lesson s03)."
      }
    ];

    const btns = $$("[data-csc]", certBox);
    const bar = $("#ci-bar", certBox);
    const chainEl = $("#ci-chain", certBox);
    const checksEl = $("#ci-checks", certBox);
    const verdEl = $("#ci-verdict", certBox);

    function showScen(idx) {
      const s = SCEN[idx];
      btns.forEach((b, j) => b.classList.toggle("on", j === idx));
      bar.innerHTML = `<span class="${s.ok ? "g" : "r"}"><b>${esc(s.bar)}</b></span>`;
      chainEl.innerHTML = s.chain.map(([st, title, sub], i) =>
        `<div style="padding:6px 9px;border-radius:6px;border:1px solid var(--faint);margin-top:${i ? "6px" : "0"};background:${st === "ok" ? "rgba(46,160,67,.12)" : "rgba(248,81,73,.14)"};border-left:3px solid var(${st === "ok" ? "--green" : "--red"})">` +
        `<b class="${st === "ok" ? "g" : "r"}">${i ? "↳ " : ""}${esc(title)}</b><br><span class="d" style="font-size:12px">${esc(sub)}</span></div>`
      ).join("");
      checksEl.innerHTML = s.checks.map(([st, txt]) =>
        `<span class="${st === "ok" ? "g" : "r"}">${esc(txt)}</span>`
      ).join("\n");
      verdEl.innerHTML = `<span class="${s.ok ? "g" : "r"}"><b>${esc(s.verdict)}</b></span>`;
    }

    btns.forEach((b, idx) => b.addEventListener("click", () => showScen(idx)));
    showScen(0);
  }
})();
