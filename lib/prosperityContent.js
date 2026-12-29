// PROSPERITY.exe — conteúdo do terminal privado.
//
// Só é servido por /api/prosperity/session depois de autenticação por PIN.
// ATENÇÃO: este ficheiro fica no repositório. NÃO colocar aqui valores,
// clientes, contas nem dados pessoais. Os registos reais vivem apenas no
// dispositivo (localStorage).
//
// Tudo o que está aqui é SIMBÓLICO: intenção e foco, nunca promessa de resultado.

export const privateContent = {
  // Fontes iniciais (GREAT_MAP_SPEC.md §3). Depois da primeira abertura são
  // configuradas no próprio terminal; mudar esta lista não altera um
  // dispositivo já iniciado.
  streams: [
    { id: 'onda', name: 'ONDA', group: 'established' },
    { id: 'fitnessclub', name: 'FITNESSCLUB', group: 'established' },
    { id: 'sayo', name: 'SAYO', group: 'established' },
    { id: 'evergreen-tarot', name: 'EVERGREEN TAROT', group: 'established' },
    { id: 'creative-work', name: 'CREATIVE WORK', group: 'established' },
    { id: 'parcerias', name: 'Parcerias', group: 'opportunity' },
    { id: 'recomendacoes', name: 'Recomendações', group: 'opportunity' },
    { id: 'projetos', name: 'Projetos', group: 'opportunity' },
    { id: 'clientes', name: 'Clientes', group: 'opportunity' },
    { id: 'produtos', name: 'Produtos', group: 'opportunity' },
    { id: 'fontes-futuras', name: 'Fontes futuras', group: 'unknown' },
  ],

  // `tone`: frequência-base (Hz) do drone. `seconds`: duração do passo.
  // {stream}, {obstacle}, {force}, {quality} e {question} são preenchidos no terminal.
  rites: {
    consecration: {
      name: 'CONSECRATION', tone: 98,
      focus: 'O ato único que ativa simbolicamente o Hypersigil.',
      steps: [
        { label: 'Presença', seconds: 45, text: 'Sentar em silêncio. Três respirações lentas e completas.' },
        { label: 'Eternal Boundary', seconds: 40, layer: 'boundary', text: 'Percorrer com o olhar o círculo exterior. Aqui dentro, tudo tem lugar.' },
        { label: 'Eternal Current', seconds: 50, layer: 'eternal', text: 'Seguir os oito nós a partir do topo: oportunidade, atração, criação, conversão, receção, retenção, expansão, nova fonte. O oitavo devolve o ciclo ao Sol.' },
        { label: 'Force Nodes', seconds: 45, layer: 'forces', text: 'Júpiter, Vénus, Mercúrio, Sol, Marte, Saturno, Plutão. Saudar cada força pelo nome.' },
        { label: 'Six Domains', seconds: 45, layer: 'domains', text: 'Atrair, criar, converter, receber, reter, expandir. Um só movimento em seis gestos.' },
        { label: 'Revenue Orbit', seconds: 40, layer: 'revenue', text: 'Reconhecer as fontes que já existem, as que se aproximam e as que ainda não têm nome.' },
        { label: 'Infinite Current', seconds: 45, layer: 'infinite', text: 'Seguir a corrente do infinito: FLOW de um lado, WEALTH do outro, sem interrupção.' },
        { label: 'Alchemical Heart', seconds: 45, layer: 'heart', silence: true, text: 'Permanecer no coração do sigilo, em silêncio.' },
        { label: 'Source', seconds: 45, layer: 'source', text: 'Pousar o olhar no Sol central. A origem está acesa.' },
        { label: 'Declaração', seconds: 45, quote: true, text: 'Não existe uma única porta de entrada para a prosperidade. Todas as portas estão abertas.' },
      ],
    },
    daily: {
      name: 'DAILY ACTIVATION', tone: 110,
      focus: 'Alinhar o dia com uma força e uma ação concreta.',
      steps: [
        { label: 'Presença', seconds: 30, text: 'Três respirações, com o olhar no Sol central.' },
        { label: 'Força do dia', seconds: 40, layer: 'forces', text: '{force}. {quality}.' },
        { label: 'Pergunta', seconds: 60, silence: true, text: '{question}' },
        { label: 'Declaração', seconds: 30, quote: true, text: 'Todas as portas estão abertas. Hoje atravesso uma.' },
      ],
    },
    stream: {
      name: 'STREAM ACTIVATION', tone: 130.81,
      focus: 'Dirigir atenção e intenção a uma única fonte.',
      steps: [
        { label: 'Presença', seconds: 30, text: 'Três respirações. Trazer à atenção uma única fonte: {stream}.' },
        { label: 'Reconhecimento', seconds: 45, layer: 'revenue', text: 'O que é que {stream} já oferece a quem a encontra?' },
        { label: 'Corrente', seconds: 60, layer: 'infinite', text: 'Ver a corrente de {stream} a percorrer os seis domínios: ser encontrada, criada, escolhida, recebida, cuidada, expandida.' },
        { label: 'Contemplação', seconds: 60, silence: true, text: 'Em qual dos seis domínios {stream} pede atenção agora?' },
        { label: 'Declaração', seconds: 30, quote: true, text: '{stream} está aberta, em circulação e em crescimento.' },
      ],
    },
    transmutation: {
      name: 'TRANSMUTATION', tone: 164.81,
      focus: 'Fazer um bloqueio atravessar as sete forças até se tornar um passo.',
      opening: { label: 'Nomear', seconds: 40, text: '«{obstacle}». Olhar para isto de frente, sem o resolver ainda.' },
      forceSeconds: 40,
      closing: { label: 'Declaração', seconds: 40, quote: true, text: 'O que estava parado volta a circular.' },
    },
    weekly: {
      name: 'WEEKLY CONVERGENCE', tone: 146.83,
      focus: 'Reunir a semana: o que foi feito, o que chegou, o que segue.',
      steps: [
        { label: 'Presença', seconds: 40, text: 'Três respirações. Deixar a semana assentar.' },
        { label: 'Registo real da semana', seconds: 120, review: true, text: 'Olhar para os factos, sem julgamento.' },
        { label: 'Gratidão', seconds: 60, layer: 'revenue', text: 'Agradecer a cada fonte que esteve ativa e a cada pessoa por trás dela.' },
        { label: 'Two Treasures', seconds: 60, layer: 'infinite', text: 'O que chegou esta semana para circular? O que ficou para construir?' },
        { label: 'Contemplação', seconds: 90, silence: true, text: 'Permanecer no centro, onde todas as fontes convergem.' },
        { label: 'Próxima semana', seconds: 60, text: 'Escolher uma só prioridade. Será registada no fim como próxima ação.' },
        { label: 'Declaração', seconds: 40, quote: true, text: 'O ciclo fecha-se e recomeça. Toda a chegada é uma nova origem.' },
      ],
    },
  },

  // Uma pergunta por força: usada na Daily Activation e na Transmutation.
  questions: {
    jupiter: 'Que possibilidade maior existe para além do que estou a ver?',
    venus: 'Quem poderia gostar de fazer parte disto?',
    mercurio: 'Que mensagem, proposta ou conversa está por enviar?',
    sol: 'O que precisa de ser visto com mais clareza?',
    marte: 'Qual é o gesto mais pequeno que posso fazer hoje?',
    saturno: 'Que estrutura ou limite tornaria isto sustentável?',
    plutao: 'O que está pronto para terminar ou mudar de forma?',
  },
}
