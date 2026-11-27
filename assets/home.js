// home page: lesson cards and the threat-model layers; CARDS, HOME and LAYERS come from the page in its language
["start", "access", "browser", "server", "ops", "survey"].forEach(g => {
  $("#cards-" + g).innerHTML = CARDS.filter(c => c.grp === g).map(c => `<a class="card${g === "survey" ? " survey" : ""}" data-slug="${c.slug}" href="${c.slug}.html"><span class="n">${g === "survey" ? HOME.q + c.num : HOME.s + c.num}</span><span class="h">${c.title}</span><span class="s">${c.blurb}</span><span class="st">${g === "survey" ? HOME.take : HOME.unread}</span></a>`).join("");
});
$$(".card[data-slug]").forEach(c => { if (!c.classList.contains("survey") && store.get("read:" + c.dataset.slug, false)) { c.classList.add("read"); $(".st", c).textContent = HOME.read; } });
$("#layers").innerHTML = Object.keys(LAYERS).map(k => `<button class="btn" type="button" data-k="${k}">${k}</button>`).join("");
$$("#layers button").forEach(b => { const f = () => { $$("#layers button").forEach(x => x.classList.toggle("on", x === b)); const [d, s] = LAYERS[b.dataset.k]; $("#layer-out").innerHTML = `<b>${b.dataset.k}</b>: ${d}\n<span class="d">${HOME.covered}</span> ${s.map(x => `<span class="k">${x}</span>`).join(" · ")}`; }; b.addEventListener("click", f); b.addEventListener("mouseenter", f); });
