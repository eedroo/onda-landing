import { useState } from 'react'
import { PanelHead } from './Terminal.jsx'
import * as S from './store.js'

export default function System({ state, update }) {
  const [pending, setPending] = useState(null)
  const [msg, setMsg] = useState('')

  function exportFile() {
    const url = URL.createObjectURL(new Blob([S.exportJson(state)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `prosperity-${S.dayKey()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function pick(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setMsg('')
    try { setPending(S.importJson(await file.text())) } catch { setPending(null); setMsg('Este ficheiro não é uma cópia válida do PROSPERITY.exe.') }
  }

  function apply() {
    if (update(() => pending)) setMsg('Cópia importada.')
    setPending(null)
  }

  const count = (s) => `${s.entries.length} registos, ${s.rites.length} rituais, ${s.streams?.length ?? 0} fontes`

  return (
    <>
      <PanelHead title="SISTEMA" />
      <div className="rx-grid2">
        <section className="rx-card">
          <p className="rx-kicker">CÓPIA DE SEGURANÇA</p>
          <p>Neste dispositivo: {count(state)}. Nada é enviado para o servidor. Se limpares os dados do browser, só a cópia exportada os recupera.</p>
          <div className="px-actions">
            <button className="rx-ghost is-main" onClick={exportFile}>EXPORTAR</button>
            <label className="rx-ghost px-file">IMPORTAR<input type="file" accept="application/json,.json" onChange={pick} /></label>
          </div>
          {pending && (
            <div className="px-confirm" role="alert">
              <p>A cópia tem {count(pending)}. Vai substituir tudo o que está neste dispositivo.</p>
              <div className="px-actions">
                <button className="rx-ghost is-main" onClick={apply}>SUBSTITUIR</button>
                <button className="rx-ghost" onClick={() => setPending(null)}>CANCELAR</button>
              </div>
            </div>
          )}
          {msg && <p role="status">{msg}</p>}
        </section>
        <section className="rx-card">
          <p className="rx-kicker">PERMANÊNCIA</p>
          <p>A ativação é um ato único. O sigilo permanece simbolicamente ativo mesmo com esta página fechada.</p>
          <p>A animação é outra coisa: o browser suspende-a quando a página está fechada ou escondida, e ela retoma quando voltas. O endereço está disponível 24/7 porque o site está alojado, sem nenhum processo a correr no servidor.</p>
        </section>
        <section className="rx-card">
          <p className="rx-kicker">SÍMBOLO E FACTO</p>
          <p><span className="rx-kind is-intention">SIMBÓLICO</span> Sigilo, forças, rituais e afirmações. Orientam a atenção, não garantem clientes, vendas ou pagamentos.</p>
          <p><span className="rx-kind is-fact">REGISTO REAL</span> Ações e resultados que escreveste à mão. O terminal não se liga a bancos nem calcula previsões.</p>
        </section>
      </div>
    </>
  )
}
