// RESIDENCY.exe — conteúdo do terminal privado.
//
// Só é servido por /api/residency/session depois de autenticação por PIN.
// ATENÇÃO: o repositório é público — este ficheiro é legível no GitHub.
// NÃO colocar aqui moradas, números de processo, nomes completos nem
// documentos. Dados sensíveis ficam fora do código.

export const correspondences = [
  { key: 'mercurio', name: 'Mercúrio', glyph: '☿', force: 'Movimento' },
  { key: 'sol', name: 'Sol', glyph: '☉', force: 'Clareza' },
  { key: 'jupiter', name: 'Júpiter', glyph: '♃', force: 'Expansão' },
  { key: 'venus', name: 'Vénus', glyph: '♀', force: 'Harmonia' },
  { key: 'saturno', name: 'Saturno', glyph: '♄', force: 'Estrutura' },
  { key: 'fogo', name: 'Fogo', glyph: '△', force: 'Transmutação' },
  { key: 'lua', name: 'Lua', glyph: '☾', force: 'Materialização' },
  { key: 'quintessencia', name: 'Quintessência', glyph: '✦', force: 'Concretização' },
]

export const privateContent = {
  principle: {
    en: 'NOTHING IS IGNORED. EVERYTHING IS TRANSMUTED.',
    pt: 'Nada é ignorado. Tudo é transmutado.',
  },

  activation: {
    // Preservada exatamente — não editar.
    motherIntention:
      'O processo de residência está resolvido favoravelmente. A autorização foi concedida e o meu cartão está nas minhas mãos.',
    // PROPOSTA — não foi fornecido texto. Substituir pelo texto definitivo.
    complementaryIntention:
      'Cada entidade envolvida cumpre a sua parte com clareza e no tempo certo, e cada obstáculo encontra o seu caminho de solução.',
    complementaryIsDraft: true,

    opening: [
      'Sentar em silêncio. Três respirações lentas e completas.',
      'Olhar o Core Sigil durante alguns instantes, sem esforço.',
      'Ler a Intenção-mãe em voz alta, uma vez.',
      'Visualizar o Blessing Field a envolver os sete núcleos do Great Map.',
      'Declarar: «Nada é ignorado. Tudo é transmutado.»',
    ],
    closing: [
      'Agradecer a cada um dos sete núcleos, pela ordem do mapa.',
      'Ler a Intenção complementar.',
      'Registar no Transmutation Engine qualquer ação concreta ou acontecimento verificável da semana.',
      'Três respirações. Fechar o terminal.',
    ],

    sessions: [
      {
        week: 1, correspondence: 'mercurio', title: 'Movimento',
        focus: 'O processo volta a circular entre as entidades.',
        visualization: 'Correntes douradas partem do Seeker e percorrem os sete núcleos, sem paragens, até regressarem ao centro.',
        affirmation: 'A comunicação flui e cada passo do processo avança.',
        sound: 'Tom contínuo e suave; respiração ritmada ao longo da visualização.',
      },
      {
        week: 2, correspondence: 'sol', title: 'Clareza',
        focus: 'Os factos tornam-se visíveis e completos.',
        visualization: 'Uma luz dourada ilumina a Court; cada documento fica legível e ordenado.',
        affirmation: 'Tudo o que precisa de ser visto é visto com clareza.',
        sound: 'Sino ou taça no início e no fim; silêncio entre ambos.',
      },
      {
        week: 3, correspondence: 'jupiter', title: 'Expansão',
        focus: 'Abrem-se caminhos e possibilidades favoráveis.',
        visualization: 'O Blessing Field expande-se em anéis concêntricos, envolvendo cada núcleo com amplitude.',
        affirmation: 'Os caminhos certos abrem-se no tempo certo.',
        sound: 'Drone grave e prolongado.',
      },
      {
        week: 4, correspondence: 'venus', title: 'Harmonia',
        focus: 'Cooperação entre o Legal Guardian, a Court e a AIMA.',
        visualization: 'As linhas de cooperação do mapa tornam-se contínuas e serenas, em ouro claro.',
        affirmation: 'As entidades cooperam entre si em harmonia.',
        sound: 'Música instrumental lenta e consonante.',
      },
      {
        week: 5, correspondence: 'saturno', title: 'Estrutura',
        focus: 'Prazos, formalidades e decisões ganham forma firme.',
        visualization: 'A geometria do mapa estabiliza: cada ligação torna-se um eixo sólido entre núcleos.',
        affirmation: 'O processo segue a sua estrutura até à conclusão.',
        sound: 'Pulsação lenta e regular (metrónomo ou tambor suave).',
      },
      {
        week: 6, correspondence: 'fogo', title: 'Transmutação',
        focus: 'Cada obstáculo registado é convertido num caminho de solução.',
        visualization: 'Cada registo do Transmutation Engine entra num fogo dourado e sai como uma ação concreta.',
        affirmation: 'Nada é ignorado. Tudo é transmutado.',
        sound: 'Crepitar de lume ou som crescente de intensidade moderada.',
      },
      {
        week: 7, correspondence: 'lua', title: 'Materialização',
        focus: 'Casa da Moeda e CTT: o cartão é produzido e entregue.',
        visualization: 'O cartão forma-se, segue pela circulação até ao Seeker e repousa nas suas mãos.',
        affirmation: 'O meu cartão está nas minhas mãos.',
        sound: 'Silêncio total durante a visualização; taça no fecho.',
      },
    ],
    closingSeal: {
      correspondence: 'quintessencia',
      title: 'Concretização',
      text: 'A Quintessência não é uma oitava sessão: é o selo do ciclo. Só se regista como concretizado o que for confirmado por um acontecimento verificável.',
    },

    blessingField:
      'O Blessing Field envolve os sete núcleos — The Seeker, Legal Guardian, The Court, Judicial Force, AIMA, Casa da Moeda e CTT — e todas as pessoas que neles trabalham. Que cada uma atue com clareza, boa vontade e justiça, para benefício de todos.',
  },

  engine: {
    correspondences,
    // Registos de referência (servidor). Os registos novos criados no
    // terminal ficam guardados apenas no dispositivo (localStorage).
    records: [
      {
        id: 'ref-aima-tribunal',
        situation: 'Possível falta de colaboração da AIMA perante o tribunal.',
        origin: 'Indicação ainda não confirmada. Deve ser verificada através da consulta dos autos completos.',
        correspondence: 'sol',
        solution: 'Clareza total sobre o que consta nos autos e, se confirmada, colaboração efetiva da AIMA com o tribunal.',
        actions: ['Obter e consultar os autos completos do processo.', 'Confirmar com o Legal Guardian o que consta efetivamente.'],
        status: 'por-confirmar',
        events: [],
        reference: true,
      },
    ],
  },
}
