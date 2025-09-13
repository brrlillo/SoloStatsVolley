// soloStats123 · ES — PWA básica
// Datos principales
const state = {
  team: { name: "", score: 0 },
  opp: { name: "", score: 0 },
  setNumber: 1,
  players: [], // {name, number}
  libero: null,
  rotation: [], // [numbers]
  currentServerIndex: 0,
  log: [], // [{ts, set, teamAction, number, act, scoreT, scoreO}]
};

// Utilidad
const $ = (sel) => document.querySelector(sel);
const el = (tag, attrs={}, children=[]) => {
  const n = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => {
    if (k === "text") n.textContent = v;
    else n.setAttribute(k,v);
  });
  (Array.isArray(children)?children:[children]).forEach(c=> c && n.appendChild(c));
  return n;
};

function save(){ localStorage.setItem("soloStats123-es", JSON.stringify(state)); }
function load(){
  const s = localStorage.getItem("soloStats123-es");
  if (s){ Object.assign(state, JSON.parse(s)); }
}
load();

// PWA install prompt
let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e)=>{
  e.preventDefault();
  deferredPrompt = e;
  $("#installBtn").hidden = false;
});
$("#installBtn").addEventListener("click", async ()=>{
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  $("#installBtn").hidden = true;
});

// Inicializar UI
function render(){
  $("#teamName").value = state.team.name || "";
  $("#opponentName").value = state.opp.name || "";
  $("#teamLabel").textContent = state.team.name || "Equipo";
  $("#oppLabel").textContent = state.opp.name || "Rival";
  $("#teamScore").textContent = state.team.score;
  $("#oppScore").textContent = state.opp.score;
  $("#setNumber").value = state.setNumber;
  // Players
  const wrap = $("#players"); wrap.innerHTML = "";
  state.players.forEach(p => {
    wrap.appendChild(el("span", {class:"player"}, [
      el("span",{class:"num",text:p.number}), el("span",{text:p.name})
    ]));
  });
  // Log
  const ul = $("#log"); ul.innerHTML = "";
  state.log.slice().reverse().forEach(item => {
    const t = new Date(item.ts).toLocaleTimeString();
    ul.appendChild(el("li", {text: `[${t}] Set ${item.set} · #${item.number || "-"} · ${item.act} · ${item.scoreT}-${item.scoreO}` }));
  });
  // Stats
  renderStats();
}
render();

// Inputs de cabecera
$("#teamName").addEventListener("input", e=>{ state.team.name=e.target.value; render(); save(); });
$("#opponentName").addEventListener("input", e=>{ state.opp.name=e.target.value; render(); save(); });
$("#setNumber").addEventListener("change", e=>{ state.setNumber = parseInt(e.target.value||1); save(); });

$("#addPlayer").addEventListener("click", ()=>{
  const name = $("#playerName").value.trim();
  const num = $("#playerNumber").value.trim();
  if (!name || !num) return alert("Ingresa nombre y número.");
  if (state.players.some(p=>p.number===num)) return alert("Ese número ya existe.");
  state.players.push({name, number:num});
  $("#playerName").value=""; $("#playerNumber").value="";
  save(); render();
});

$("#setLibero").addEventListener("click", ()=>{
  const ln = $("#liberoNumber").value.trim();
  if (!ln) return alert("Ingresa número de líbero.");
  state.libero = ln; save(); alert("Líbero definido: #"+ln);
});

$("#setRotation").addEventListener("click", ()=>{
  const val = $("#rotationInput").value.trim();
  if (!val) return alert("Ingresa 6 números separados por coma.");
  const arr = val.split(",").map(s=>s.trim());
  if (arr.length!==6) return alert("Deben ser 6 números.");
  state.rotation = arr;
  state.currentServerIndex = 0;
  save(); alert("Rotación fijada: "+arr.join(" · "));
});

$("#whoServes").addEventListener("click", ()=>{
  if (!state.rotation.length) return alert("Primero define la rotación.");
  const num = state.rotation[state.currentServerIndex % 6];
  alert("Saca #"+num);
});

// Marcador
document.querySelectorAll("[data-score]").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const side = btn.getAttribute("data-score");
    const delta = parseInt(btn.getAttribute("data-delta"));
    if (side === "team"){
      state.team.score = Math.max(0, state.team.score + delta);
      if (delta>0){ // rotación en punto propio
        state.currentServerIndex = (state.currentServerIndex+1)%6;
      }
    } else {
      state.opp.score = Math.max(0, state.opp.score + delta);
    }
    save(); render();
  });
});

// Acciones
document.querySelectorAll(".actions button").forEach(b=>{
  b.addEventListener("click", ()=>{
    $("#actionNumber").focus();
  });
});
$("#logAction").addEventListener("click", ()=>{
  const num = $("#actionNumber").value.trim();
  const actBtn = document.activeElement && document.activeElement.getAttribute("data-act")
    ? document.activeElement
    : null;
  let act = null;
  if (actBtn) act = actBtn.getAttribute("data-act");
  if (!act){
    // fallback: last clicked action button
    const last = window._lastActionBtn;
    if (last) act = last;
  }
  if (!act) return alert("Haz clic en una acción antes de registrar.");
  if (num && !state.players.some(p=>p.number===num)) return alert("El número no existe en la planilla.");
  const item = {
    ts: Date.now(),
    set: state.setNumber,
    number: num || null,
    act,
    scoreT: state.team.score,
    scoreO: state.opp.score
  };
  state.log.push(item);
  window._lastActionBtn = act;
  save(); render();
});
document.querySelectorAll(".actions button").forEach(b=>{
  b.addEventListener("click", ()=>{
    window._lastActionBtn = b.getAttribute("data-act");
  });
});

$("#undoAction").addEventListener("click", ()=>{
  state.log.pop();
  save(); render();
});

$("#doSub").addEventListener("click", ()=>{
  const out = $("#subOut").value.trim();
  const _in = $("#subIn").value.trim();
  if (!out || !_in) return alert("Completa ambos números.");
  if (!state.players.some(p=>p.number===out) || !state.players.some(p=>p.number===_in)){
    return alert("Ambos números deben existir.");
  }
  // en rotación, reemplazar si corresponde
  const idx = state.rotation.indexOf(out);
  if (idx>=0) state.rotation[idx] = _in;
  const item = { ts: Date.now(), set: state.setNumber, number: `${out}>${_in}`, act: "Cambio", scoreT: state.team.score, scoreO: state.opp.score };
  state.log.push(item);
  $("#subOut").value=""; $("#subIn").value="";
  save(); render();
});

$("#startSet").addEventListener("click", ()=>{
  state.team.score=0; state.opp.score=0; save(); render();
});
$("#endSet").addEventListener("click", ()=>{
  alert(`Set ${state.setNumber} finalizado: ${state.team.name||"Equipo"} ${state.team.score} - ${state.opp.score} ${state.opp.name||"Rival"}`);
  state.setNumber += 1; save(); render();
});
$("#resetAll").addEventListener("click", ()=>{
  if (!confirm("¿Seguro que quieres reiniciar todo el partido?")) return;
  const keepNames = {team:state.team.name, opp:state.opp.name};
  Object.keys(state).forEach(k=> delete state[k]);
  Object.assign(state, {
    team:{name:keepNames.team||"", score:0},
    opp:{name:keepNames.opp||"", score:0},
    setNumber:1, players:[], libero:null, rotation:[], currentServerIndex:0, log:[]
  });
  save(); render();
});

// Estadísticas por jugadora y equipo
function buildStats(){
  const perPlayer = {}; // {number:{name, counts:{[act]:n}}}
  const team = {};
  const count = (bag, key)=> bag[key] = (bag[key]||0)+1;

  state.log.forEach(ev => {
    if (!ev.act) return;
    count(team, ev.act);
    if (ev.number){
      if (!perPlayer[ev.number]){
        const name = (state.players.find(p=>p.number===ev.number)||{}).name || "";
        perPlayer[ev.number] = { name, counts:{} };
      }
      count(perPlayer[ev.number].counts, ev.act);
    }
  });
  return {perPlayer, team};
}

function renderStats(){
  const root = $("#stats"); root.innerHTML = "";
  const {perPlayer, team} = buildStats();
  // Team table
  const acts = new Set();
  Object.values(perPlayer).forEach(p=> Object.keys(p.counts).forEach(a=>acts.add(a)));
  Object.keys(team).forEach(a=>acts.add(a));
  const cols = ["#","Nombre", ...Array.from(acts).sort()];
  const tbl = el("table");
  const thead = el("thead",{},[ el("tr",{}, cols.map(c=> el("th",{text:c}))) ]);
  const tbody = el("tbody");
  Object.entries(perPlayer).forEach(([num, p])=>{
    const tr = el("tr");
    tr.appendChild(el("td",{text:num}));
    tr.appendChild(el("td",{text:p.name}));
    Array.from(acts).sort().forEach(a=>{
      tr.appendChild(el("td",{text: p.counts[a]||0 }));
    });
    tbody.appendChild(tr);
  });
  // Totals row
  const trT = el("tr");
  trT.appendChild(el("td",{text:"Σ"}));
  trT.appendChild(el("td",{text:"Equipo"}));
  Array.from(acts).sort().forEach(a=>{
    trT.appendChild(el("td",{text: team[a]||0 }));
  });
  tbody.appendChild(trT);

  tbl.appendChild(thead); tbl.appendChild(tbody);
  root.appendChild(tbl);
}

function toCSV(){
  const rows = [["ts","set","#","acción","score_equipo","score_rival"]];
  state.log.forEach(ev=>{
    rows.push([new Date(ev.ts).toISOString(), ev.set, ev.number||"", ev.act, ev.scoreT, ev.scoreO]);
  });
  return rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(",")).join("\n");
}
$("#exportCSV").addEventListener("click", ()=>{
  const blob = new Blob([toCSV()], {type:"text/csv"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const team = state.team.name || "equipo";
  a.download = `soloStats123-es_${team}_set${state.setNumber}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

$("#clearStats").addEventListener("click", ()=>{
  if (!confirm("¿Limpiar acciones del set actual?")) return;
  const keep = state.log.filter(ev => ev.set !== state.setNumber);
  state.log = keep;
  save(); render();
});

// Registrar service worker
if ("serviceWorker" in navigator){
  window.addEventListener("load", ()=>{
    navigator.serviceWorker.register("service-worker.js");
  });
}
