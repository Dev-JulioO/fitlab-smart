import { useState, useEffect } from "react";
import {
  Zap, Dumbbell, Salad, GlassWater, ArrowRight, ArrowLeft, Flame, Beef, ShoppingBag, MessageCircle,
  RotateCcw, Check, Loader2, Calculator, Target, Clock, MapPin, Coffee, Leaf, FlaskConical, Activity, Info,
} from "lucide-react";
import { CONFIG, compraAtiva, whatsappAtivo, modoDemo, linkWhatsApp } from "./config.js";
import { OBJETIVOS, obterRecomendados } from "./data/produtos.js";
import { NIVEIS, LIMITES, validarBiometria, calcularMetas } from "./lib/nutricao.js";

const ICONES_OBJ = { zap: Zap, dumbbell: Dumbbell, salad: Salad, copo: GlassWater };
const ICONES_SPEC = { calorias: Flame, cafeina: Coffee, taurina: Zap, proteina: Beef, fibras: Leaf, carnitina: FlaskConical };
const AVISO_ESTIMATIVA = "Estimativas gerais para adultos, calculadas com a equação de Mifflin-St Jeor. Os ajustes calóricos e a proteína por quilo seguem regras demonstrativas do protótipo e não substituem a avaliação de um nutricionista ou médico.";
const ESTADO_INICIAL = { tela: "welcome", passo: 1, objetivoId: null, nivelId: null, bio: { peso: "", altura: "", idade: "", sexo: "" }, tentou: false, metas: null };

/* ===================== ESTILO DA MARCA ===================== */
const GLASS = "bg-slate-900/80 backdrop-blur-md border border-blue-900/50 rounded-2xl shadow-xl shadow-blue-950/30";
const CTA = "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-600/30 transition duration-300 hover:-translate-y-0.5 hover:shadow-cyan-500/40 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:translate-y-0 disabled:cursor-not-allowed disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:shadow-none";

// Fontes: Montserrat (títulos geométricos) + Dancing Script (toque caligráfico)
const FONTES = `@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700;800;900&family=Dancing+Script:wght@600;700&display=swap');
button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #22d3ee;outline-offset:2px}
.f-title{font-family:'Montserrat',system-ui,sans-serif;letter-spacing:-0.02em}
.f-script{font-family:'Dancing Script','Brush Script MT',cursive;font-weight:700;letter-spacing:0}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

// Palavra de destaque em estilo caligráfico
const Script = ({ children }) => <span className="f-script text-cyan-400 text-[1.15em] font-bold">{children}</span>;

// Ícone de linha dentro de badge circular sutil
const IconBadge = ({ icon: Icon, size = 18, className = "" }) => (
  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-500/40 bg-blue-500/10 text-cyan-400 ${className}`}>
    <Icon size={size} strokeWidth={1.75} />
  </span>
);

// Logo: "fitlab" com um frasco de laboratório no lugar da letra "b"
const Logo = ({ className = "text-3xl" }) => (
  <div className={`f-title flex items-end font-black lowercase leading-none text-white ${className}`} aria-label="fitlab">
    <span>fitla</span>
    <svg viewBox="0 0 24 32" className="ml-[0.04em] h-[1.05em] w-auto" aria-hidden="true">
      <rect x="2" y="0" width="4.5" height="30" rx="2.2" fill="currentColor" />
      {/* bojo do frasco com líquido ciano */}
      <path d="M13 10h6M14 10v5l-5 8.5A3 3 0 0 0 11.6 28h8.8a3 3 0 0 0 2.6-4.5L18 15v-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 22.5h10l1.3 2A2 2 0 0 1 20.6 27H11.4a2 2 0 0 1-1.7-2.5z" fill="#22d3ee" />
    </svg>
  </div>
);

// Fundo: gradiente azul + grade de laboratório em baixíssima opacidade
const Fundo = () => (
  <>
    <div aria-hidden className="fixed inset-0 -z-20 bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900" />
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-10"
      style={{ backgroundImage: "linear-gradient(#60a5fa 1px,transparent 1px),linear-gradient(90deg,#60a5fa 1px,transparent 1px)", backgroundSize: "44px 44px", maskImage: "linear-gradient(to bottom,black,transparent 85%)", WebkitMaskImage: "linear-gradient(to bottom,black,transparent 85%)" }} />
    <div aria-hidden className="pointer-events-none fixed -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
  </>
);

const OpcaoCard = ({ ativo, onClick, icon, titulo, sub }) => (
  <button onClick={onClick} aria-pressed={ativo}
    className={`flex w-full items-center gap-4 p-5 text-left md:p-6 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${GLASS} ${ativo ? "!border-cyan-400/70 !bg-blue-600/20" : "hover:!border-blue-500/40"}`}>
    {icon && <IconBadge icon={icon} className={ativo ? "!bg-cyan-400 !text-slate-950" : ""} />}
    <span className="flex-1">
      <span className="block font-bold text-white">{titulo}</span>
      <span className="block text-sm text-slate-400">{sub}</span>
    </span>
    {ativo && <Check size={20} className="text-cyan-400" />}
  </button>
);

const CampoNumero = ({ id, label, unidade, value, onChange, erro, placeholder }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm text-slate-300">{label}</label>
    <div className={`flex items-center rounded-xl border bg-slate-950/50 px-4 focus-within:border-cyan-400/70 ${erro ? "border-rose-400/70" : "border-blue-900/60"}`}>
      <input id={id} type="text" inputMode="decimal" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!erro} aria-describedby={erro ? `${id}-erro` : undefined}
        className="w-full bg-transparent py-3 text-white outline-none placeholder:text-slate-500" />
      <span className="text-sm text-slate-400">{unidade}</span>
    </div>
    {erro && <p id={`${id}-erro`} role="alert" className="mt-1.5 text-sm text-rose-300">{erro}</p>}
  </div>
);

const Metrica = ({ icon, titulo, valor, unidade, texto }) => (
  <div className={`space-y-3 p-6 lg:p-8 ${GLASS}`}>
    <div className="flex items-center gap-3 text-slate-300"><IconBadge icon={icon} /> {titulo}</div>
    <p className="f-title text-4xl font-black text-white">{valor} <span className="text-lg font-semibold text-cyan-400">{unidade}</span></p>
    <p className="text-sm text-slate-400">{texto}</p>
  </div>
);

const Demo = ({ children }) => (
  <p className="flex items-start gap-2 rounded-xl border border-blue-500/40 bg-blue-500/10 px-4 py-3 text-sm text-slate-200"><Info size={16} className="mt-0.5 shrink-0 text-cyan-400" />{children}</p>
);

const ProdutoCard = ({ produto, motivo }) => {
  const [imgOk, setImgOk] = useState(!!produto.imagem);
  const [aviso, setAviso] = useState("");
  const specs = produto.especificacoes ?? [];
  const whats = "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-emerald-900/30 transition duration-300 hover:-translate-y-0.5 hover:brightness-110";
  const demoMsg = (o) => `Demonstração: ${o} ainda não está conectado a um serviço real. Nenhuma compra ou pedido foi realizado.`;
  return (
    <article className={`flex flex-col overflow-hidden ${GLASS}`}>
      <div className="relative h-48 bg-blue-950">
        {imgOk ? <img src={produto.imagem} alt={`Imagem ilustrativa: ${produto.nome}`} loading="lazy" onError={() => setImgOk(false)} className="h-full w-full object-cover" />
          : <div className="flex h-full items-center justify-center text-cyan-400/50"><FlaskConical size={48} strokeWidth={1.25} aria-hidden="true" /></div>}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-cyan-400/40 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-md">{produto.categoria}</span>
        {imgOk && <span className="absolute bottom-3 left-3 rounded bg-slate-950/70 px-2 py-0.5 text-xs text-slate-300">Imagem ilustrativa</span>}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6 lg:p-8">
        {motivo && <p className="text-sm font-semibold text-cyan-400">{motivo}</p>}
        <h3 className="f-title text-lg font-extrabold leading-snug text-white">{produto.nome}</h3>
        {produto.descricao && <p className="text-sm text-slate-300">{produto.descricao}</p>}
        {specs.length > 0 && (
          <ul className="grid gap-3">
            {specs.map(({ icone, rotulo, valor }) => (
              <li key={rotulo} className="flex items-center gap-3 text-sm">
                <IconBadge icon={ICONES_SPEC[icone] ?? FlaskConical} size={14} className="!h-7 !w-7" />
                <span className="text-slate-400">{rotulo}</span>
                <span className="ml-auto pl-2 text-right font-semibold text-white">{valor}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-2">
          <p className="f-title text-2xl font-black text-white">{produto.preco ?? "Preço não informado"}</p>
          {produto.demonstrativo && <p className="text-xs text-slate-400">Preço e especificações demonstrativos</p>}
        </div>
        <div className="mt-2 grid grid-cols-1 gap-3 border-t border-blue-900/50 pt-6">
          {compraAtiva
            ? <a href={CONFIG.urlLoja} target="_blank" rel="noopener noreferrer" className={`${CTA} w-full`}><ShoppingBag size={18} /> Comprar no Site</a>
            : <button type="button" onClick={() => setAviso(demoMsg("o site da loja"))} className={`${CTA} w-full`}><ShoppingBag size={18} /> Comprar no Site (demo)</button>}
          {whatsappAtivo
            ? <a href={linkWhatsApp(produto)} target="_blank" rel="noopener noreferrer" className={whats}><MessageCircle size={18} /> Pedir via WhatsApp</a>
            : <button type="button" onClick={() => setAviso(demoMsg("o WhatsApp da loja"))} className={whats}><MessageCircle size={18} /> Pedir via WhatsApp (demo)</button>}
          {aviso && <p role="status" className="text-sm text-slate-300">{aviso}</p>}
        </div>
      </div>
    </article>
  );
};

/* ===================== APP ===================== */
export default function FitLabSmart() {
  const [s, setS] = useState(ESTADO_INICIAL);
  const up = (patch) => setS((p) => ({ ...p, ...patch }));
  const { passo, bio, tentou, metas } = s;
  const objetivo = OBJETIVOS.find((o) => o.id === s.objetivoId);
  const nivel = NIVEIS.find((n) => n.id === s.nivelId);

  // Resultados e carregamento só existem com dados válidos; caso contrário volta ao questionário.
  const pronto = !!(metas && objetivo && nivel);
  const tela = (s.tela === "resultado" || s.tela === "loading") && !pronto ? "quiz" : s.tela;

  const errosBio = passo === 3 ? validarBiometria(bio) : {};
  const erroEscolha = passo === 1 && !objetivo ? "Selecione um objetivo para continuar."
    : passo === 2 && !nivel ? "Selecione um nível de atividade para continuar." : "";
  const campoErro = (c) => (tentou ? errosBio[c] : undefined);

  const avancar = () => {
    if (erroEscolha || Object.keys(errosBio).length) return up({ tentou: true });
    if (passo < 3) return up({ passo: passo + 1, tentou: false });
    up({ metas: calcularMetas({ ...bio, nivel, objetivo }), tela: "loading", tentou: false });
  };

  // Transição do carregamento; o timer é cancelado se o usuário reiniciar antes de terminar.
  useEffect(() => {
    if (s.tela !== "loading") return;
    const t = setTimeout(() => setS((p) => (p.tela === "loading" ? { ...p, tela: "resultado" } : p)), 1000);
    return () => clearTimeout(t);
  }, [s.tela]);

  const fmt = (n) => n.toLocaleString("pt-BR");
  const setBio = (campo) => (v) => up({ bio: { ...bio, [campo]: v } });
  const recomendados = objetivo ? obterRecomendados(objetivo.id) : [];

  return (
    <div className="relative min-h-screen text-slate-300 antialiased">
      <style>{FONTES}</style>
      <Fundo />
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-6 flex items-center justify-between"><Logo /></header>

        {tela === "welcome" && (
          <section className="flex flex-1 flex-col justify-center gap-6 py-8 md:items-center md:gap-8 md:py-12 md:text-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-sm text-cyan-300"><FlaskConical size={14} /> Protótipo acadêmico</span>
            <h1 className="f-title text-4xl font-black leading-[1.1] text-white md:max-w-4xl md:text-6xl lg:text-7xl">
              Descubra seu Hype Drink e suplemento ideal <Script>do seu jeito</Script>, em segundos
            </h1>
            <p className="text-lg text-slate-300 md:max-w-2xl md:text-xl">Responda a um quiz de 3 etapas e veja estimativas de gasto de energia e proteína, com sugestões de produtos do catálogo de demonstração.</p>
            <button onClick={() => up({ tela: "quiz" })} className={`${CTA} w-full text-lg md:w-auto md:px-10`}>Iniciar avaliação gratuita <ArrowRight size={20} /></button>
            {modoDemo && <div className="md:max-w-2xl"><Demo>Preços, especificações e imagens são demonstrativos. Compra no site e WhatsApp ainda não estão conectados.</Demo></div>}
            <ul className="mt-4 grid w-full grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
              {[[Calculator, "Estimativas", "TMB, gasto diário e proteína"], [Target, "Por objetivo", "Sugestões por regras fixas"], [MessageCircle, "Contato direto", "Site ou WhatsApp (quando ativos)"]].map(([I, t, sub]) => (
                <li key={t} className={`flex items-center gap-4 p-6 text-left ${GLASS}`}><IconBadge icon={I} /><span><span className="block font-bold text-white">{t}</span><span className="block text-sm text-slate-400">{sub}</span></span></li>
              ))}
            </ul>
          </section>
        )}

        {tela === "quiz" && (
          <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
            <div>
              <div className="mb-2 flex justify-between text-sm text-slate-300"><span>Passo {passo} de 3</span><span>{Math.round((passo / 3) * 100)}%</span></div>
              <div role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={passo} aria-label="Progresso do questionário" className="h-2 overflow-hidden rounded-full bg-blue-950">
                <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500" style={{ width: `${(passo / 3) * 100}%` }} />
              </div>
            </div>

            {passo === 1 && (<>
              <h2 className="f-title text-2xl font-extrabold text-white">Qual é o seu principal <Script>objetivo</Script>?</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">{OBJETIVOS.map((o) => <OpcaoCard key={o.id} ativo={s.objetivoId === o.id} onClick={() => up({ objetivoId: o.id, tentou: false })} icon={ICONES_OBJ[o.icone]} titulo={o.titulo} sub={o.sub} />)}</div>
            </>)}
            {passo === 2 && (<>
              <h2 className="f-title text-2xl font-extrabold text-white">Qual o seu nível de <Script>atividade física</Script>?</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">{NIVEIS.map((n) => <OpcaoCard key={n.id} ativo={s.nivelId === n.id} onClick={() => up({ nivelId: n.id, tentou: false })} icon={Activity} titulo={n.titulo} sub={n.sub} />)}</div>
            </>)}
            {passo === 3 && (<>
              <h2 className="f-title text-2xl font-extrabold text-white">Seus dados para calcular as <Script>estimativas</Script></h2>
              <div className={`grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 md:p-8 lg:grid-cols-4 ${GLASS}`}>
                {["peso", "altura", "idade"].map((c) => (
                  <CampoNumero key={c} id={`campo-${c}`} label={c[0].toUpperCase() + c.slice(1)} unidade={LIMITES[c].un} value={bio[c]} onChange={setBio(c)} erro={campoErro(c)} placeholder={{ peso: "75", altura: "175", idade: "28" }[c]} />
                ))}
                <div role="group" aria-labelledby="lbl-sexo">
                  <span id="lbl-sexo" className="mb-1.5 block text-sm text-slate-300">Sexo biológico (variante da equação)</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[["M", "Masculino"], ["F", "Feminino"]].map(([v, l]) => (
                      <button key={v} type="button" onClick={() => setBio("sexo")(v)} aria-pressed={bio.sexo === v}
                        className={`rounded-xl border py-3 text-sm font-semibold transition ${bio.sexo === v ? "border-cyan-400/70 bg-blue-600/20 text-white" : "border-blue-900/60 text-slate-300 hover:border-blue-500/40"}`}>{l}</button>
                    ))}
                  </div>
                  {campoErro("sexo") && <p role="alert" className="mt-1.5 text-sm text-rose-300">{campoErro("sexo")}</p>}
                </div>
              </div>
              <p className="text-sm text-slate-400">Seus dados são usados só neste cálculo, no seu navegador. Nada é enviado ou salvo.</p>
            </>)}

            {tentou && erroEscolha && <p role="alert" className="text-sm text-rose-300">{erroEscolha}</p>}
            <div className="mt-auto flex flex-col-reverse gap-3 pt-4 sm:flex-row">
              <button type="button" onClick={() => (passo === 1 ? up({ tela: "welcome", tentou: false }) : up({ passo: passo - 1, tentou: false }))} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-900/60 px-6 py-3.5 text-slate-300 transition hover:border-blue-500/50 sm:w-auto"><ArrowLeft size={18} /> Voltar</button>
              <button type="button" onClick={avancar} className={`${CTA} w-full sm:flex-1`}>{passo === 3 ? "Ver resultado" : "Continuar"} <ArrowRight size={18} /></button>
            </div>
          </section>
        )}

        {tela === "loading" && (
          <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center" role="status">
            <Loader2 size={48} className="animate-spin text-cyan-400" aria-hidden="true" />
            <p className="max-w-md text-lg text-slate-300">Calculando suas estimativas e selecionando sugestões do catálogo de demonstração...</p>
          </section>
        )}

        {tela === "resultado" && pronto && (
          <section className="flex flex-col gap-10 py-4">
            <div>
              <h2 className="f-title text-3xl font-black text-white md:text-4xl">Suas estimativas estão <Script>prontas</Script></h2>
              <p className="mt-2 text-slate-300">Objetivo: {objetivo.titulo} · Atividade: {nivel.titulo}</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              <Metrica icon={FlaskConical} titulo="TMB" valor={fmt(metas.tmb)} unidade="kcal/dia" texto="Energia que o corpo gasta em repouso." />
              <Metrica icon={Flame} titulo="Gasto diário (TDEE)" valor={fmt(metas.tdee)} unidade="kcal/dia" texto={`TMB × ${nivel.fator} (${nivel.titulo}).`} />
              <Metrica icon={Target} titulo="Meta calórica de referência" valor={fmt(metas.metaKcal)} unidade="kcal/dia"
                texto={`${metas.ajusteKcal === 0 ? "Sem ajuste: igual ao gasto diário." : `Regra demonstrativa: ${metas.ajusteKcal > 0 ? "+" : ""}${metas.ajusteKcal} kcal sobre o gasto diário.`}${metas.limitadaPelaTmb ? " Limitada à TMB por segurança." : ""}`} />
              <Metrica icon={Beef} titulo="Proteína estimada" valor={metas.proteinaG} unidade="g/dia" texto={`${String(metas.proteinaPorKg).replace(".", ",")} g por kg × ${bio.peso} kg. Estimativa geral, não é prescrição.`} />
            </div>
            <Demo>{AVISO_ESTIMATIVA}</Demo>
            <div>
              <h3 className="f-title text-xl font-extrabold text-white">Sugestões <Script>para você</Script></h3>
              <p className="mb-4 mt-1 text-sm text-slate-400">Seleção por regras fixas do protótipo, sem inteligência artificial e sem caráter de recomendação clínica.</p>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">{recomendados.map(({ produto, motivo }) => <ProdutoCard key={produto.id} produto={produto} motivo={motivo} />)}</div>
            </div>
            <div className={`flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between lg:p-8 ${GLASS}`}>
              {CONFIG.loja.endereco && <span className="flex items-center gap-3 text-sm"><IconBadge icon={MapPin} /> {CONFIG.loja.endereco}</span>}
              {CONFIG.loja.horario && <span className="flex items-center gap-3 text-sm"><IconBadge icon={Clock} /> {CONFIG.loja.horario}</span>}
              <button type="button" onClick={() => setS(ESTADO_INICIAL)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/40 px-6 py-3.5 font-semibold text-cyan-300 transition hover:bg-blue-500/10 md:ml-auto md:w-auto"><RotateCcw size={16} /> Refazer avaliação</button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
