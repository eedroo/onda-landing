// Dados PÚBLICOS do PROSPERITY.exe — arquitetura conceptual (GREAT MAP V1.0).
// Sem fontes concretas nem registos: esses só existem dentro do terminal.

export const SIGIL_SRC = '/prosperity/hypersigil.webp'
export const SIGIL_SIZE = 1254

export const FORCES = [
  { id: 'jupiter', name: 'Júpiter', glyph: '♃', quality: 'Expansão' },
  { id: 'venus', name: 'Vénus', glyph: '♀', quality: 'Atração e relações' },
  { id: 'mercurio', name: 'Mercúrio', glyph: '☿', quality: 'Comunicação e comércio' },
  { id: 'sol', name: 'Sol', glyph: '☉', quality: 'Visibilidade' },
  { id: 'marte', name: 'Marte', glyph: '♂', quality: 'Ação' },
  { id: 'saturno', name: 'Saturno', glyph: '♄', quality: 'Estrutura' },
  { id: 'plutao', name: 'Plutão', glyph: '♇', quality: 'Transmutação' },
]

// Força do dia, por dia da semana (0 = domingo). Regências tradicionais; a
// segunda-feira, que seria da Lua, fica com Plutão, a sétima força do mapa.
export const DAY_FORCE = ['sol', 'plutao', 'marte', 'mercurio', 'jupiter', 'venus', 'saturno']

export const DOMAINS = [
  { id: 'attraction', name: 'ATTRACTION', desc: 'Ser encontrado: presença, visibilidade, relações.' },
  { id: 'creation', name: 'CREATION', desc: 'Dar forma: produtos, serviços, obra.' },
  { id: 'conversion', name: 'CONVERSION', desc: 'Do interesse ao compromisso: conversas, propostas, acordos.' },
  { id: 'receiving', name: 'RECEIVING', desc: 'Receber: faturar, cobrar, aceitar o que chega.' },
  { id: 'retention', name: 'RETENTION', desc: 'Cuidar: acompanhar quem já confia, guardar parte do que chega.' },
  { id: 'expansion', name: 'EXPANSION', desc: 'Crescer: novas fontes, novos alcances.' },
]

export const GROUPS = [
  { id: 'established', name: 'ESTABLISHED STREAMS', short: 'ESTABLISHED', desc: 'Fontes que já existem e têm nome.' },
  { id: 'opportunity', name: 'OPPORTUNITY STREAMS', short: 'OPPORTUNITY', desc: 'Parcerias, recomendações, projetos, clientes e produtos em aproximação.' },
  { id: 'unknown', name: 'UNKNOWN STREAMS', short: 'UNKNOWN ∞', desc: 'Fontes futuras, ainda sem nome.' },
]

export const TREASURES = [
  { id: 'flow', name: 'FLOW', desc: 'O que circula: entradas, vendas, pagamentos, liquidez.' },
  { id: 'wealth', name: 'WEALTH', desc: 'O que permanece: reservas, património, capital, independência.' },
]

export const SOURCE = { id: 'source', name: 'THE SOURCE', desc: 'Origem simbólica de possibilidades, recursos e oportunidades.' }

export const MATERIAL = {
  id: 'material',
  name: 'THE MATERIAL WORLD',
  desc: 'Onde a intenção encontra os factos. Aqui só conta o que foi realmente registado.',
  items: ['Clientes', 'Vendas', 'Contratos', 'Pagamentos', 'Poupança', 'Património', 'Liberdade financeira'],
}

// HYPERSIGIL GEOMETRY V1.1 — os oito medalhões exteriores são as oito etapas
// da ETERNAL CURRENT, no sentido dos ponteiros a partir do topo. Não são
// forças planetárias. O oitavo, NEW SOURCE, devolve o ciclo a THE SOURCE (Sol).
// As etapas 2 a 7 coincidem com os seis domínios.
export const STAGES = ['OPPORTUNITY', 'ATTRACTION', 'CREATION', 'CONVERSION', 'RECEIVING', 'RETENTION', 'EXPANSION', 'NEW SOURCE']
export const LOOP = [...STAGES, 'SOURCE']

export const LAYERS = [
  { id: 'boundary', name: 'Eternal Boundary', desc: 'O círculo que contém e protege o sistema.' },
  { id: 'eternal', name: 'Eight Eternal Current Nodes', desc: 'As oito etapas do circuito. A última abre novas fontes e regressa à origem.' },
  { id: 'forces', name: 'Seven Force Nodes', desc: 'Os motores arquetípicos que alimentam o movimento.' },
  { id: 'domains', name: 'Six Domains', desc: 'Os campos operacionais onde a intenção se torna obra.' },
  { id: 'revenue', name: 'Revenue Orbit', desc: 'A órbita das fontes: estabelecidas, em aproximação e desconhecidas.' },
  { id: 'infinite', name: 'Infinite Current', desc: 'FLOW e WEALTH numa única corrente contínua.' },
  { id: 'heart', name: 'Alchemical Heart', desc: 'O lugar onde o que está parado se transforma.' },
  { id: 'source', name: 'The Source', desc: 'O Sol central, origem e destino de tudo o que circula.' },
]
