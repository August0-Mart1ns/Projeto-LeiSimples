import { ChevronRight, FolderOpen, Search, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import Cabecalho from './Cabecalho'
import { getArea } from './utils'

export default function Documentos({ secao, casos, edicoes, onAbrirDocumentos, onAtualizar }) {
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [atualizando, setAtualizando] = useState(false)
  const rows = casos.map((caso) => {
    const documentos = edicoes[String(caso.id)]?.documentos || []
    return {
      caso,
      documentos,
      recebidos: documentos.filter((d) => d.status === 'em_analise').length,
      pendentes: documentos.filter((d) => ['solicitado', 'reenvio_solicitado', 'em_analise'].includes(d.status)).length,
    }
  }).filter(({ caso, pendentes }) => {
    const match = `${caso.cidadao || ''} ${getArea(caso)} ${caso.id}`.toLocaleLowerCase('pt-BR').includes(busca.toLocaleLowerCase('pt-BR'))
    return match && (filtro === 'todos' || pendentes > 0)
  })
  return (
    <>
      <Cabecalho secao={secao} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="flex min-w-[230px] flex-1 items-center gap-2 rounded-xl border border-cream-darker bg-white px-4 py-3"><Search size={17} className="text-teal" /><span className="sr-only">Buscar caso</span><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cidadão, área ou caso..." className="w-full bg-transparent text-sm outline-none" /></label>
        <select aria-label="Filtrar documentos" value={filtro} onChange={(e) => setFiltro(e.target.value)} className="rounded-xl border border-cream-darker bg-white px-4 py-3 text-sm text-navy"><option value="todos">Todos os casos</option><option value="pendentes">Com pendências</option></select>
        <button type="button" disabled={atualizando} onClick={async () => { setAtualizando(true); try { await onAtualizar?.() } finally { setAtualizando(false) } }} className="inline-flex items-center gap-2 rounded-xl border border-cream-darker bg-white px-4 py-3 text-sm font-medium text-navy disabled:opacity-60"><RefreshCw size={16} className={atualizando ? 'animate-spin' : ''} /> Atualizar</button>
      </div>
      {!rows.length ? <div className="rounded-[24px] border border-dashed border-cream-darker bg-white p-10 text-center"><FolderOpen size={32} className="mx-auto text-teal/50" /><p className="mt-4 font-semibold text-navy">Nenhum caso encontrado</p><p className="mt-1 text-sm text-gray-400">Os atendimentos ativos com documentos aparecerão aqui.</p></div>
        : <div className="space-y-3">{rows.map(({ caso, documentos, recebidos, pendentes }) => (
          <button key={caso.id} type="button" onClick={() => onAbrirDocumentos(caso.id)} className="flex w-full flex-wrap items-center gap-4 rounded-[20px] border border-cream-darker bg-white p-5 text-left shadow-sm transition hover:border-teal/40 hover:bg-teal-pale/20">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-pale text-teal"><FolderOpen size={22} /></span>
            <span className="min-w-[140px] flex-1"><span className="block font-semibold text-navy">{caso.cidadao || 'Cidadão'} · #{caso.id}</span><span className="mt-1 block text-xs text-gray-500">{getArea(caso)} · {documentos.length} documento(s)</span></span>
            {recebidos > 0 && <span className="rounded-full bg-teal-pale px-3 py-1 text-xs font-semibold text-teal">{recebidos} recebido(s)</span>}
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pendentes > 0 ? 'bg-gold-pale text-gold' : 'bg-teal-pale text-teal'}`}>{pendentes > 0 ? `${pendentes} pendente(s)` : documentos.length ? 'Sem envios pendentes' : 'Sem documentos cadastrados'}</span>
            <ChevronRight size={18} className="text-teal" />
          </button>
        ))}</div>}
      <p className="mt-5 text-xs text-gray-400">Documentos solicitados e seus estados são consultados no backend. Envio e revisão são operações registradas no servidor.</p>
    </>
  )
}
