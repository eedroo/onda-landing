import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  // @onda/design-system distribui os componentes como .jsx fonte (não
  // pré-compilado) — ver o pacote (exports aponta para src/react/*.jsx).
  // Por defeito, o build SSR do Vite externaliza dependências de
  // node_modules (fica um `import` normal no bundle de saída, resolvido
  // pelo próprio Node em runtime) — e o Node não sabe interpretar .jsx
  // sozinho. noExternal força o Vite a processar este pacote através do
  // mesmo pipeline (incluindo a transformação JSX) usado para o resto da
  // app, também nos builds SSR (scripts/prerender.mjs).
  ssr: {
    noExternal: ['@onda/design-system'],
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        agendar: resolve(__dirname, 'agendar.html'),
        // RESIDENCY.exe — aplicação independente em /residency (identidade
        // própria, sem o design system da Onda). Servida por cleanUrls.
        residency: resolve(__dirname, 'residency.html'),
        // PROSPERITY.exe — segundo terminal ritual, em /prosperity.
        prosperity: resolve(__dirname, 'prosperity.html'),
      },
    },
  },
})
