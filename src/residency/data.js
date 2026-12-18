// Dados PÚBLICOS do RESIDENCY.exe — sem dados jurídicos pessoais.

export const NUCLEI = [
  { id: 'seeker', n: '01', name: 'The Seeker' },
  { id: 'guardian', n: '02', name: 'Legal Guardian' },
  { id: 'court', n: '03', name: 'The Court' },
  { id: 'force', n: '04', name: 'Judicial Force' },
  { id: 'aima', n: '05', name: 'AIMA' },
  { id: 'moeda', n: '06', name: 'Casa da Moeda' },
  { id: 'ctt', n: '07', name: 'CTT' },
]

// Tipos de relação: cooperação, comunicação, circulação.
export const LINKS = [
  { a: 'seeker', b: 'guardian', type: 'cooperation' },
  { a: 'guardian', b: 'court', type: 'communication' },
  { a: 'court', b: 'force', type: 'communication' },
  { a: 'court', b: 'aima', type: 'communication' },
  { a: 'guardian', b: 'aima', type: 'communication' },
  { a: 'force', b: 'aima', type: 'cooperation' },
  { a: 'aima', b: 'moeda', type: 'circulation' },
  { a: 'moeda', b: 'ctt', type: 'circulation' },
  { a: 'ctt', b: 'seeker', type: 'circulation' },
]

export const LINK_LABELS = {
  cooperation: 'Cooperação',
  communication: 'Comunicação',
  circulation: 'Circulação',
}

// Intenção simbólica (não é um resultado já alcançado).
export const CENTER = { title: 'RESIDENCY GRANTED', sub: 'O cartão nas mãos', kind: 'INTENÇÃO' }

// Caminho do ficheiro oficial do Core Sigil. Colocar o ficheiro aprovado
// em public/residency/core-sigil.webp.
export const SIGIL_SRC = '/residency/core-sigil.webp'
