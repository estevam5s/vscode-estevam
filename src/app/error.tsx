'use client'
export default function Erro({ reset }: { reset: () => void }) { return <div className="texto"><h1>Não consegui abrir</h1><p>A leitura dos dados falhou.</p><button type="button" className="botao" onClick={reset}>Tentar de novo</button></div> }
