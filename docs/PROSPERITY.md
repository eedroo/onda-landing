# PROSPERITY.exe — Ritual Terminal

Aplicação independente em `/prosperity`, irmã do RESIDENCY.exe. Tem `noindex`,
não entra no sitemap e não há ligações para ela no site.

## Arquitetura

| Parte | Ficheiros |
|---|---|
| Entrada Vite própria | `prosperity.html`, `vite.config.js` (input `prosperity`) |
| Página pública + terminal | `src/prosperity/*` |
| Estado, validação e métricas | `src/prosperity/store.js` |
| Construção dos rituais | `src/prosperity/rites.js` |
| Mapa conceptual (público) | `src/prosperity/data.js` |
| Fontes iniciais e guiões (só com sessão) | `lib/prosperityContent.js` |
| Autenticação | `lib/prosperityAuth.js`, `api/prosperity/{auth,session}.js` |
| Hypersigil | `public/prosperity/hypersigil.webp` |
| Testes | `tests/prosperity.test.mjs` |

Reutiliza do RESIDENCY o CSS-base, o `PinGate`, o `audio.js` e o limite de
tentativas: uma alteração nesses ficheiros afeta os dois terminais. PIN,
cookie, assinatura e dados são separados.

## Hypersigil
A imagem é a matriz original, só convertida para WebP à mesma resolução
(1254 × 1254). Nunca é rodada nem deformada: Sol, órbitas, nós e corrente são
um SVG transparente por cima (`Sigil.jsx`).

### Geometria V1.1 (oficial)
Substitui a lista de camadas da V1.0. Três estruturas independentes, à volta
do Sol central (THE SOURCE):

- **8 Eternal Current Nodes** — os oito medalhões exteriores, a partir do topo
  e no sentido dos ponteiros: OPPORTUNITY, ATTRACTION, CREATION, CONVERSION,
  RECEIVING, RETENTION, EXPANSION, NEW SOURCE. Não são forças planetárias.
- **7 Force Nodes** — forças arquetípicas.
- **6 Domains** — domínios operacionais; coincidem com as etapas 2 a 7.

NEW SOURCE é a abertura de novas fontes e o regresso do ciclo a THE SOURCE.
Eternal Current (circuito exterior) não é o mesmo que Infinite Current (o
infinito central, FLOW/WEALTH).

A obra original não tem divisões de sete nem de seis: essas duas camadas são
desenhadas por cima, só quando abertas. Os glifos dos medalhões são
decorativos e não têm significado atribuído.

## Ativação e permanência
A consagração faz-se uma vez (`activatedAt`) e o estado passa a HYPERSIGIL
ONLINE. O browser suspende a animação com a página fechada ou escondida e
retoma-a ao voltar. A disponibilidade 24/7 vem do alojamento; não há nenhum
processo contínuo no servidor.

## Rituais
Consecration (única), Daily Activation (força do dia), Stream Activation,
Transmutation (um bloqueio atravessa as sete forças) e Weekly Convergence
(revê os factos da semana). Todos, menos a consagração, podem terminar numa
ação planeada.

## Símbolo e facto
- **Simbólico**: `activatedAt`, `rites`.
- **Registo real**: `entries`, escritos à mão. Uma venda fechada e o pagamento
  recebido têm totais separados. Ações planeadas não contam como feitas.

## Persistência
`localStorage` (`px.prosperity.v1`), só no dispositivo. Exportar e importar em
Sistema; importar substitui tudo, com confirmação. O ficheiro exportado não é
cifrado.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `PROSPERITY_PIN` | sim | 4 a 12 dígitos. Sem ela o terminal fica fechado. |
| `SESSION_SECRET` | recomendada | A mesma do RESIDENCY. |
| `PROSPERITY_SESSION_HOURS` | não | Omissão: 8. |

## Executar e testar
```bash
npm run test:prosperity
npx vercel dev   # com PROSPERITY_PIN em .env.local → /prosperity
```

### Checklist manual
- [ ] PIN errado recusa; PIN certo abre; CLOSE SESSION volta a pedir PIN
- [ ] Consagração → HYPERSIGIL ONLINE; mantém-se depois de recarregar
- [ ] Os rituais só abrem depois da consagração
- [ ] Som só depois do clique; pausa e volume funcionam
- [ ] Registar ação e resultado; os totais do mapa e das fontes acompanham
- [ ] Exportar, limpar dados do browser, importar: tudo regressa
- [ ] Com "reduzir movimento" ativo, nada se mexe
- [ ] `/residency` continua igual

## Limitações
- O repositório é público: `lib/prosperityContent.js` (nomes das fontes e
  guiões) é legível no GitHub.
- Quem tiver acesso ao browser desbloqueado pode ler o `localStorage`: o PIN
  protege o terminal, não cifra os registos.
- O limite de tentativas do PIN é por instância serverless.
