// RESIDENCY.exe — conteúdo do terminal privado.
//
// Só é servido por /api/residency/session depois de autenticação por PIN.
// ATENÇÃO: o repositório é público — este ficheiro é legível no GitHub.
// NÃO colocar aqui moradas, números de processo, nomes completos nem
// documentos.
//
// Classificação usada em todo o conteúdo (nunca misturar):
//   'fact'        facto documentado
//   'unconfirmed' situação por confirmar
//   'intention'   intenção simbólica
//   'action'      ação prática
//   'achieved'    resultado efetivamente alcançado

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
    // PROPOSTA — o texto definitivo não foi fornecido. Substituir aqui.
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
      'Três respirações. Deixar a luz baixar devagar.',
    ],

    // Uma sessão principal por semana (10–15 min). Sem ativação diária.
    // `tone`: frequência-base (Hz) do drone contemplativo da sessão — elemento
    // estético, sem qualquer efeito comprovado sobre decisões administrativas.
    sessions: [
      {
        week: 1, name: 'CONVERGENCE', correspondence: null, tone: 98,
        focus: 'Reunir os sete núcleos e estabelecer a intenção.',
        visualization: 'Os sete núcleos acendem-se um a um — The Seeker, Legal Guardian, The Court, Judicial Force, AIMA, Casa da Moeda, CTT — e as suas correntes convergem para o centro, onde a intenção ganha forma.',
        affirmation: 'Os sete núcleos estão reunidos em torno de um único resultado.',
        contemplation: 'Permanecer no centro do mapa, onde tudo converge.',
        sound: 'Drone grave e estável; silêncio no momento de contemplação.',
      },
      {
        week: 2, name: 'CLARITY', correspondence: 'sol', tone: 110,
        focus: 'Verdade, reconhecimento dos argumentos e discernimento.',
        visualization: 'Uma luz solar entra na The Court. Cada argumento torna-se legível, cada documento ordenado, e o discernimento ilumina o que é verdadeiro.',
        affirmation: 'A verdade é vista e os argumentos são reconhecidos.',
        contemplation: 'Deixar a luz permanecer, sem procurar nada.',
        sound: 'Tom claro e luminoso; pausas de silêncio.',
      },
      {
        week: 3, name: 'MOVEMENT', correspondence: 'mercurio', tone: 123.47,
        focus: 'Comunicação, circulação e movimento processual.',
        visualization: 'Correntes douradas percorrem as ligações entre os núcleos. Mensagens partem e chegam, e o processo avança de etapa em etapa.',
        affirmation: 'A comunicação circula e o processo avança.',
        contemplation: 'Observar o movimento das correntes sem as conduzir.',
        sound: 'Drone com pulsação lenta, como uma corrente que circula.',
      },
      {
        week: 4, name: 'HARMONY', correspondence: 'venus', tone: 130.81,
        focus: 'Cooperação, bênçãos e condições favoráveis para todos os intervenientes.',
        visualization: 'O Blessing Field expande-se e envolve cada pessoa que trabalha em cada núcleo. As linhas de cooperação tornam-se serenas e contínuas.',
        affirmation: 'Todos os intervenientes cooperam em condições favoráveis.',
        contemplation: 'Enviar bênçãos a cada núcleo, um de cada vez.',
        sound: 'Intervalos consonantes e suaves.',
      },
      {
        week: 5, name: 'STRUCTURE', correspondence: 'saturno', tone: 146.83,
        focus: 'Organização, capacidade institucional e cumprimento dos procedimentos.',
        visualization: 'A geometria do mapa estabiliza. Cada procedimento encaixa no seu lugar e cada instituição tem a capacidade de cumprir a sua parte.',
        affirmation: 'Os procedimentos são cumpridos com organização e capacidade.',
        contemplation: 'Sentir a estabilidade da estrutura.',
        sound: 'Drone grave e firme, quase imóvel.',
      },
      {
        week: 6, name: 'TRANSMUTATION', correspondence: 'fogo', tone: 164.81,
        focus: 'Transformação simbólica da pendência em decisão favorável.',
        visualization: 'A pendência entra no fogo dourado do Transmutation Engine e sai transformada numa decisão favorável.',
        affirmation: 'A pendência é transmutada em decisão favorável.',
        contemplation: 'Contemplar o fogo que transforma sem destruir.',
        sound: 'Textura crescente e depois silêncio.',
      },
      {
        week: 7, name: 'MATERIALIZATION', correspondence: 'lua', tone: 174.61,
        focus: 'Concessão, produção, expedição e visualização do cartão nas mãos.',
        visualization: 'A autorização é concedida. A Casa da Moeda produz o cartão, os CTT expedem-no, e o cartão chega a casa e repousa nas mãos do Seeker.',
        affirmation: 'O meu cartão está nas minhas mãos.',
        contemplation: 'Sentir o peso e a textura do cartão nas mãos.',
        sound: 'Silêncio na visualização final; drone suave no fecho.',
      },
    ],

    blessingField:
      'O Blessing Field envolve os sete núcleos — The Seeker, Legal Guardian, The Court, Judicial Force, AIMA, Casa da Moeda e CTT — e todas as pessoas que neles trabalham. Que cada uma atue com clareza, boa vontade e justiça, para benefício de todos.',
  },

  // Motor simbólico: transmuta continuamente os obstáculos já identificados.
  // Não é atualizado manualmente — o seu único "estado final" real é o
  // processo concluir-se e o cartão chegar a casa.
  engine: {
    correspondences,
    records: [
      {
        id: 'aima-tribunal',
        situation: 'Possível falta de colaboração da AIMA perante o tribunal.',
        situationKind: 'unconfirmed',
        origin: 'Situação por confirmar através da consulta dos autos completos. Não é um facto definitivamente estabelecido.',
        correspondence: 'sol',
        solution: 'Colaboração efetiva da AIMA com o tribunal e decisão favorável.',
        actions: ['Consultar os autos completos do processo.', 'Confirmar com o Legal Guardian o que consta efetivamente.'],
        // uma transmutação por correspondência — percorridas em ciclo contínuo
        transmutations: {
          mercurio: 'A comunicação entre a AIMA e o tribunal volta a circular.',
          sol: 'Os autos completos tornam visível o que realmente aconteceu.',
          jupiter: 'Abrem-se os meios para que a colaboração aconteça.',
          venus: 'AIMA e tribunal cooperam com boa vontade.',
          saturno: 'Cada procedimento é cumprido no seu prazo.',
          fogo: 'A pendência é transmutada em resposta.',
          lua: 'A colaboração materializa-se no processo.',
          quintessencia: 'Colaboração efetiva e decisão favorável.',
        },
      },
    ],
  },
}
