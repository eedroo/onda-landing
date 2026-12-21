/* Dados de contacto/identidade da própria Onda, geridos em Configurações →
   Dados da Onda no Onda OS (GET /api/dados-onda, sem autenticação). Mudar lá
   muda aqui — sem precisar de tocar em código ou fazer novo deploy.
   Falha a leitura (offline, CORS, etc.) → mantém os valores por omissão
   abaixo, o site nunca fica bloqueado à espera disto. */

const ONDA_OS_URL = import.meta.env.VITE_ONDA_OS_URL || 'https://os.onda.work';

const DADOS_ONDA_DEFAULT = {
  nomeAgencia: 'Onda Digital',
  email: '',
  telefone: '',
  whatsapp: '',
  website: '',
  instagram: '',
  linkedin: '',
  morada: '',
  nif: '',
};

let dadosOnda = { ...DADOS_ONDA_DEFAULT };
let dadosOndaPromise = null;

export function getDadosOnda() {
  return dadosOnda;
}

export function loadDadosOnda() {
  if (!dadosOndaPromise) {
    dadosOndaPromise = fetch(`${ONDA_OS_URL}/api/dados-onda`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d === 'object') dadosOnda = { ...DADOS_ONDA_DEFAULT, ...d };
        return dadosOnda;
      })
      .catch(() => dadosOnda); // falha silenciosa — fica nos valores por omissão
  }
  return dadosOndaPromise;
}
