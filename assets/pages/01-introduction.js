
const CH = [["Framework defaults", 90], ["Your application code", 55], ["Web server & TLS", 80], ["Database config", 75], ["Dependencies", 40], ["Team habits (secrets, reviews)", 60]];
$("#chain").innerHTML = CH.map((l, i) => `<div class="row" style="flex-wrap:nowrap"><label for="s${i}" style="flex:0 1 230px;min-width:0">${l[0]}</label><input type="range" id="s${i}" min="0" max="100" value="${l[1]}" style="flex:1;min-width:60px;accent-color:var(--fg)"><span id="v${i}" style="width:3ch;text-align:right"></span></div>`).join("");
function upd() {
  const v = CH.map((_, i) => +$("#s" + i).value);
  v.forEach((x, i) => $("#v" + i).textContent = x);
  const avg = Math.round(v.reduce((a, b) => a + b) / v.length), mn = Math.min(...v), wi = v.indexOf(mn);
  $("#avg").textContent = avg + "/100"; $("#min").textContent = mn + "/100";
  $("#minbar").style.width = mn + "%";
  $("#minbar").style.background = mn < 40 ? "var(--red)" : mn < 70 ? "var(--yellow)" : "var(--fg)";
  $("#chain-msg").innerHTML = `Attacker targets: <span class="r">${CH[wi][0]}</span>. ` + (mn < 40 ? "Raising the other layers barely matters until this one is fixed." : mn < 70 ? "Decent, but this layer is still the obvious entry point." : "No obvious weak spot. Keep it that way by patching and reviewing.");
}
$$("#chain input").forEach(i => i.addEventListener("input", upd)); upd();

