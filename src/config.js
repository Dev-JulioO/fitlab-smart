// Configuração central das integrações externas.
// Preencha com dados REAIS da loja para ativar os botões. Vazio = modo demonstração.
export const CONFIG = {
  loja: { nome: "FitLab", cidade: "Belém, PA", endereco: "", horario: "" },
  urlLoja: "",   // ex.: "https://www.sualoja.com.br" (precisa ser https)
  whatsapp: "",  // só dígitos com DDI e DDD, ex.: "5591XXXXXXXXX"
};

export const urlValida = (u) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
export const whatsappValido = (n) => /^55\d{10,11}$/.test(n || "");

export const compraAtiva = urlValida(CONFIG.urlLoja);
export const whatsappAtivo = whatsappValido(CONFIG.whatsapp);
export const modoDemo = !compraAtiva || !whatsappAtivo;

export const linkWhatsApp = (produto) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(
    `Olá, ${CONFIG.loja.nome}! Tenho interesse no produto "${produto.nome}". Poderia me passar disponibilidade e preço?`
  )}`;
