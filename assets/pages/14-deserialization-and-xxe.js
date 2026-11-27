
function ym() {
  const v = $("#ym-in").value, tags = [...v.matchAll(/!ruby\/(object|hash|struct|marshal):?([\w:]*)/g)].map(m => m[2] || m[1]);
  const hasDate = /\d{4}-\d{2}-\d{2}/.test(v);
  if (tags.length) {
    $("#ym-a").innerHTML = tags.map(t => `<span class="r">instantiates ${esc(t)}</span>`).join("\n") + (tags.some(t => /WriteAdapter|BufferedIO|TarReader/.test(t)) ? '\n<span class="r">→ gadget chain reaches Kernel#system: code execution</span>' : "");
    $("#ym-b").innerHTML = `<span class="g">Psych::DisallowedClass:\nTried to load unspecified class: ${esc(tags[0])}</span>`;
  } else {
    $("#ym-a").innerHTML = '<span class="y">loads plain data (fine here, dangerous by design)</span>';
    $("#ym-b").innerHTML = hasDate ? '<span class="y">Psych::DisallowedClass: Date\n(add permitted_classes: [Date])</span>' : '<span class="g">loads plain data</span>';
  }
  $("#ym-c").innerHTML = '<span class="g">only strings, numbers, booleans, null, arrays, hashes exist in JSON: no objects to instantiate</span>';
}
$("#ym-in").addEventListener("input", ym); $$("[data-ym]").forEach(b => b.onclick = () => { $("#ym-in").value = b.dataset.ym; ym(); }); ym();
function blf() {
  const n = +$("#bl-lv").value; $("#bl-lvv").textContent = n;
  let d = '<?xml version="1.0"?>\n<!DOCTYPE lolz [\n  <!ENTITY lol0 "lol">\n';
  for (let i = 1; i <= n; i++) d += `  <!ENTITY lol${i} "${Array(10).fill("&lol" + (i - 1) + ";").join("")}">\n`;
  d += `]>\n<lolz>&lol${n};</lolz>`;
  $("#bl-doc").textContent = d;
  const bytes = 3 * Math.pow(10, n), fmt = b => b >= 1e9 ? (b / 1e9).toFixed(1) + " GB" : b >= 1e6 ? (b / 1e6).toFixed(1) + " MB" : b >= 1e3 ? (b / 1e3).toFixed(1) + " KB" : b + " B";
  $("#bl-out").innerHTML = `document size: ${d.length} bytes → expands to <b>${fmt(bytes)}</b> (${(10 ** n).toLocaleString()} copies of "lol")` + (bytes > 1e8 ? '\n<span class="r">enough to exhaust a server\'s memory</span>' : "") + '\n<span class="d">defense: disable DTDs / entity expansion (Nokogiri default), limit upload size</span>';
}
$("#bl-lv").addEventListener("input", blf); blf();

