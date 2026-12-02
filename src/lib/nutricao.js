// Regras de cálculo e validação, sem dependência de React.
export const LIMITES = {
  peso: { min: 30, max: 300, un: "kg" },
  altura: { min: 120, max: 230, un: "cm" },
  idade: { min: 18, max: 80, un: "anos" }, // protótipo atende apenas adultos
};

export const NIVEIS = [
  { id: "leve", titulo: "Sedentário / Leve", sub: "1 a 2x na semana", fator: 1.2 },
  { id: "moderado", titulo: "Moderado", sub: "3 a 4x na semana · Musculação/Cardio", fator: 1.55 },
  { id: "intenso", titulo: "Intenso / Atleta", sub: "5 a 6x na semana · Musculação pesada, lutas, Crossfit", fator: 1.725 },
];

// Aceita "70,5" ou "70.5"; rejeita vazio, texto e notação científica.
export function lerNumero(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const t = v.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

// Retorna { campo: mensagem } (vazio = tudo válido). `sexo` = variante da equação ("M" | "F").
export function validarBiometria(bio) {
  const erros = {};
  for (const [campo, { min, max, un }] of Object.entries(LIMITES)) {
    const n = lerNumero(bio[campo]);
    if (n === null) erros[campo] = "Informe um número válido.";
    else if (campo === "idade" && n < min) erros[campo] = "O protótipo atende apenas adultos (18 a 80 anos).";
    else if (n < min || n > max) erros[campo] = `Use um valor entre ${min} e ${max} ${un}.`;
    else if (campo === "idade" && !Number.isInteger(n)) erros[campo] = "Use um número inteiro.";
  }
  if (bio.sexo !== "M" && bio.sexo !== "F") erros.sexo = "Selecione uma opção.";
  return erros;
}

// Mifflin-St Jeor (adultos). Regras DEMONSTRATIVAS: ajuste do objetivo, proteína 1,8 ou 2,0 g/kg
// (2,0 para hipertrofia ou nível intenso) e meta nunca abaixo da TMB (trava de segurança).
export function calcularMetas({ peso, altura, idade, sexo, nivel, objetivo }) {
  if (Object.keys(validarBiometria({ peso, altura, idade, sexo })).length || !nivel || !objetivo)
    throw new RangeError("Dados inválidos para o cálculo.");
  const [p, a, i] = [peso, altura, idade].map(lerNumero);
  const tmbBruta = 10 * p + 6.25 * a - 5 * i + (sexo === "M" ? 5 : -161);
  const tmb = Math.round(tmbBruta);
  const tdee = Math.round(tmbBruta * nivel.fator);
  const metaBruta = tdee + objetivo.ajusteKcal;
  const metaKcal = Math.max(metaBruta, tmb);
  const proteinaPorKg = objetivo.id === "hipertrofia" || nivel.id === "intenso" ? 2.0 : 1.8;
  return { tmb, tdee, ajusteKcal: objetivo.ajusteKcal, metaKcal, limitadaPelaTmb: metaKcal !== metaBruta,
    proteinaPorKg, proteinaG: Math.round(p * proteinaPorKg) };
}
