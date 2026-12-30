// Guarda no aparelho da pessoa o que ela preenche e calcula os resultados da página.
{
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const $ = (id) => document.getElementById(id);
const chave = "material-" + document.body.dataset.material;
let dados = {};
try { dados = JSON.parse(localStorage.getItem(chave)) || {}; } catch {}
const guardar = () => { try { localStorage.setItem(chave, JSON.stringify(dados)); } catch {} };
const num = (id) => Number(String($(id).value).replace(/\D/g, ""));
const real = (n, casas = 0) => Number.isFinite(n) ? "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }) : "—";
const dinheiro = (n) => real(n, n % 1 ? 2 : 0);
const pct = (n) => Number.isFinite(n) ? Math.round(n * 100) + "%" : "—";
const por = (id, t) => { $(id).textContent = t; };

const contas = {
  verba() {
    const lucro = num("lucro"), max = num("max"), meta = num("meta"), taxa = num("taxa"), verba = max * meta;
    const conversas = Math.ceil((meta * 100) / taxa);
    por("r-verba", dinheiro(verba)); por("r-dia", dinheiro(verba / 30)); por("r-parte", lucro ? pct(max / lucro) : "—");
    por("r-conv", Number.isFinite(conversas) ? conversas.toLocaleString("pt-BR") : "—");
    por("r-cconv", dinheiro((max * taxa) / 100));
  },
  numeros() {
    const inv = num("inv"), c = num("conv"), o = num("orc"), v = num("ven");
    por("r-cc", inv && c ? dinheiro(inv / c) : "—"); por("r-cv", inv && v ? dinheiro(inv / v) : "—");
    por("r-co", c ? pct(o / c) : "—"); por("r-ov", o ? pct(v / o) : "—");
  },
  sistema() {
    const pecas = ["Anúncio", "Site", "Atendimento"].map((nome, i) => ({ nome, nota: Number(dados["p" + i]) })).filter((p) => p.nota);
    if (pecas.length < 3) return por("r-peca", `Dê a nota das 3 peças (${pecas.length} de 3)`);
    const min = Math.min(...pecas.map((p) => p.nota));
    if (min === 5) return por("r-peca", "Nota 5 nas três: o sistema está de pé");
    por("r-peca", "Arrume primeiro: " + pecas.filter((p) => p.nota === min).map((p) => p.nome).join(" e ") + ` (nota ${min})`);
  },
};

function atualizar() {
  const caixas = $$(".lista .caixa");
  const n = caixas.filter((c) => c.checked).length;
  if ($("feitas")) { por("feitas", `${n} de ${caixas.length}`); $("prog").style.width = (n / caixas.length) * 100 + "%"; }
  if ($("placar")) {
    por("placar", `Você marcou ${n} de ${caixas.length}`);
    for (const f of $$(".nota")) f.classList.toggle("sim", (n > 0 || !!dados.mexeu) && n >= f.dataset.de && n <= f.dataset.ate);
  }
  contas[document.body.dataset.material]?.();
}

for (const e of $$("main input, main textarea")) {
  const id = e.type === "radio" ? e.name : e.id;
  if (id in dados) { if (e.type === "checkbox") e.checked = dados[id]; else if (e.type === "radio") e.checked = dados[id] === e.value; else e.value = dados[id]; }
  e.addEventListener("input", () => {
    if (e.inputMode === "numeric") { const v = e.value.replace(/\D/g, "").slice(0, 9); e.value = v && Number(v).toLocaleString("pt-BR"); }
    dados[id] = e.type === "checkbox" ? e.checked : e.value;
    dados.mexeu = true;
    guardar(); atualizar();
  });
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {}
  // O navegador de dentro do Instagram pode bloquear a forma moderna.
  const t = document.body.appendChild(Object.assign(document.createElement("textarea"), { value: texto }));
  t.style.cssText = "position:fixed;top:0;opacity:0"; t.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch {}
  t.remove(); return ok;
}
for (const b of $$("[data-copiar]")) {
  const rotulo = b.textContent;
  b.addEventListener("click", async () => {
    const texto = b.dataset.copiar === "respostas"
      ? $$(".passo").filter((p) => p.querySelector("textarea")).map((p, i) => `${i + 1}. ${p.querySelector("h3").textContent}\n${p.querySelector("textarea").value || "(sem resposta)"}`).join("\n\n")
      : b.closest(".msg").querySelector(".balao").textContent;
    b.textContent = (await copiar(texto)) ? "Copiado" : "Segure o texto pra copiar";
    setTimeout(() => { b.textContent = rotulo; }, 2000);
  });
}
atualizar();
}
