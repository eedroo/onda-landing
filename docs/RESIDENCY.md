# RESIDENCY.exe — Ritual Terminal

Aplicação independente em `/residency`, com identidade própria (não usa o
design system da Onda). Não toca em nenhuma rota existente.

## Arquitetura

| Parte | Ficheiros |
|---|---|
| Entrada Vite própria | `residency.html`, `vite.config.js` (input `residency`) |
| Página pública + terminal (React) | `src/residency/*` |
| Core Sigil oficial | `public/residency/core-sigil.webp` |
| API de autenticação | `api/residency/auth.js` (POST PIN), `api/residency/session.js` (GET conteúdo / DELETE sair) |
| Lógica de sessão e limite de tentativas | `lib/residencyAuth.js` |
| Conteúdo privado (só servido com sessão) | `lib/residencyContent.js` |

Em produção (Vercel) `cleanUrls` serve `residency.html` em `/residency`.
A página tem `noindex` e não entra no sitemap.

### Estados do Ritual Terminal
- **DORMANT** — o terminal em repouso ativo: mapa, correntes, partículas, sigilo a respirar.
- **INITIATING** — `INITIATE RITUAL`: correntes intensificam-se, os 7 núcleos acendem-se em sequência, o sigilo ganha luz, o drone entra em fade-in (~9 s).
- **ACTIVATED** — 9 passos (~13,5 min): abertura, intenção-mãe, foco da semana, visualização guiada, contemplação em silêncio, afirmação, contemplação, campo de bênçãos, encerramento. Play/pause, volume, passo anterior/seguinte.
- **INTEGRATION** — o áudio desvanece, a luz baixa, reflexão opcional, a sessão é registada e regressa a DORMANT.

### Som
Web Audio API, gerado no browser (sem ficheiros). Só arranca com o clique
em `INITIATE RITUAL`. As frequências são elementos contemplativos, sem
efeito comprovado sobre decisões administrativas.

### Transmutation Engine
Motor simbólico contínuo: cada obstáculo identificado percorre as oito
correspondências em ciclo e é transmutado na sua solução (Quintessência).
Não requer atualização. Para acrescentar um obstáculo, adicionar um item a
`engine.records` em `lib/residencyContent.js`.

Classificação usada no conteúdo: facto documentado · por confirmar ·
intenção simbólica · ação prática · resultado alcançado.

## Persistência
O projeto não tem base de dados. O registo de sessões (semana atual,
sessões concluídas, datas, reflexões) fica no `localStorage` do
dispositivo (`rx.ritual.v1`). Outro dispositivo começa com o registo vazio.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `RESIDENCY_PIN` | sim | PIN de 4 a 12 dígitos. Sem ela o terminal fica fechado. |
| `SESSION_SECRET` | recomendada | Chave HMAC das sessões (`openssl rand -hex 32`). Se faltar, é derivada do PIN. |
| `RESIDENCY_SESSION_HOURS` | não | Duração da sessão (omissão: 8). |

Segurança: PIN só no servidor; cookie `HttpOnly`, `SameSite=Lax`, `Secure`
em produção, limitado a `/api/residency`; mensagens de erro genéricas;
5 tentativas falhadas por IP bloqueiam esse IP 15 min.

## Executar localmente
O `npm run dev` (Vite) serve a interface mas não as funções `/api`. Para
testar o PIN, usar a CLI da Vercel:

```bash
npm install
npx vercel dev
```

com um ficheiro `.env.local` (ver `.env.example`) que contenha pelo menos
`RESIDENCY_PIN`. Abrir `http://localhost:3000/residency`.

## Publicação
1. Vercel → Project → Settings → Environment Variables: criar `RESIDENCY_PIN` e `SESSION_SECRET` (Production).
2. Fazer merge do branch para o branch de produção; a Vercel faz o deploy.
3. Abrir `https://onda.work/residency`.

## Limitações
- O repositório é público: `lib/residencyContent.js` é legível no GitHub. Não colocar lá dados pessoais, moradas, números de processo nem documentos.
- O limite de tentativas é em memória por instância serverless (melhor esforço, não global).
- O registo de sessões é local ao dispositivo.
- O projeto não tem ESLint nem TypeScript configurados; a validação é o `npm run build`.
