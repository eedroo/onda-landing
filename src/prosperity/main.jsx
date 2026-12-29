import React from 'react'
import ReactDOM from 'react-dom/client'
// base ritual partilhada com o RESIDENCY.exe; prosperity.css dá a identidade própria
import '../residency/residency.css'
import './prosperity.css'
import Prosperity from './Prosperity.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Prosperity />
  </React.StrictMode>,
)
