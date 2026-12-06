import { useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, History, Inbox, Paperclip, Search, XCircle } from 'lucide-react'
import Cabecalho from './Cabecalho'
import { getArea, getDescricao, matchesBusca, formatStatus, statusClass } from './utils'

const abas = [
  { id: 'novas', titulo: 'Novas', Icon: Inbox, descricao: 'Pedidos aguardando avaliação.' },
  { id: 'analise', titulo: 'Em análise', Icon: Search, descricao: 'Solicitações em análise registradas no backend.' },
  { id: 'historico', titulo: 'Histórico', Icon: History, descricao: 'Pedidos já aceitos, recusados ou cancelados.' },
]

export default function Solicitacoes({ secao, solicitacoes, loading, onMarcarAnalise, onAcao, acaoEmAndamento, onAbrirCaso }) {
  const [aba, setAba] = useState('novas')
  const [busca, setBusca] = useState('')
  const filtradas = useMemo(() => solicitacoes.filter((s) => {
    const pertence = aba === 'novas' ? s.status === 'pendente'
      : aba === 'analise' ? s.status === 'em_analise'
        : ['aceita', 'recusada', 'cancelada'].includes(s.status)
    return pertence && matchesBusca(s, busca)
  }), [solicitacoes, aba, busca])

  return (
    <>
      <Cabecalho secao={secao} acao={
        <label className="flex w-full items-center gap-3 rounded-2xl border border-cream-darker bg-white px-4 py-3 shadow-sm focus-within:border-teal sm:w-[330px]">
          <Search size={18} className="shrink-0 text-teal" />
          <span className="sr-only">Buscar solicitação</span>
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cliente, cidade ou área..." className="w-full bg-transparent text-sm text-navy outline-none placeholder:text-gray-300" />
        </label>
      } />
      <div role="tablist" aria-label="Filtrar solicitações" className="mb-6 grid grid-cols-3 gap-2 rounded-[24px] border border-cream-darker bg-white p-3 sm:gap-4 sm:p-5">
        {abas.map(({ id, titulo, Icon }) => (
          <button role="tab" aria-selected={aba === id} key={id} type="button" onClick={() => setAba(id)}
            className={`group flex flex-col items-center gap-2 rounded-2xl px-2 py-3 transition sm:py-4 ${aba === id ? 'bg-teal-pale text-teal' : 'text-gray-500 hover:bg-cream'}`}>
            <span className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${aba === id ? 'border-teal bg-teal text-white' : 'border-cream-darker bg-cream text-gray-500 group-hover:border-teal/30'}`}><Icon size={19} /></span>
            <span className="text-xs font-semibold sm:text-sm">{titulo}</span>
            <span className={`h-0.5 w-12 rounded-full ${aba === id ? 'bg-teal' : 'bg-cream-darker'}`} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
        <p>{abas.find((item) => item.id === aba)?.descricao}</p>
        <span>{filtradas.length} resultado(s)</span>
      </div>
      {loading ? <p className="rounded-2xl bg-white p-6 text-sm text-gray-500">Carregando solicitações...</p>
        : filtradas.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-cream-darker bg-white p-10 text-center">
            <Inbox size={30} className="mx-auto text-teal/50" />
            <p className="mt-4 font-semibold text-navy">Nenhuma solicitação nesta aba</p>
            <p className="mt-1 text-sm text-gray-400">Altere o filtro ou aguarde novos pedidos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            {filtradas.map((s) => (
              <article key={s.id} className="flex flex-col rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm transition hover:border-teal/40 hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(s.status)}`}>{aba === 'analise' ? 'Em análise' : formatStatus(s.status)}</span>
                    <span className="rounded-full bg-teal-pale px-3 py-1 text-xs font-semibold text-teal">{getArea(s)}</span>
                  </div>
                  <span className="text-xs text-gray-400">#{s.id}</span>
                </div>
                <h2 className="mt-5 font-fraunces text-[24px] text-navy">{['pendente','em_analise'].includes(s.status) ? 'Solicitação de atendimento' : s.cidadao || 'Solicitação'}</h2>
                <p className="mt-1 text-xs text-gray-400">{s.cidade || 'Cidade não informada'}</p>
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-gray-500">{getDescricao(s)}</p>
                {s.mensagem && <div className="mt-4 rounded-2xl bg-cream p-3 text-xs leading-relaxed text-gray-500"><strong className="text-navy">Mensagem:</strong> {s.mensagem}</div>}
                {!!s.analise?.documentos?.length && <div className="mt-4 flex flex-wrap gap-2">{s.analise.documentos.slice(0, 2).map((d, i) => <span key={i} className="inline-flex items-center gap-1 rounded-full border border-cream-darker px-2.5 py-1 text-[11px] text-gray-500"><Paperclip size={11} /> {typeof d === 'string' ? d : d.nome || 'Documento solicitado'}</span>)}</div>}
                <div className="mt-5 flex flex-wrap gap-2 pt-2">
                  {['pendente', 'em_analise'].includes(s.status) ? (
                    <>
                      <button type="button" onClick={() => onMarcarAnalise(s.id)} disabled={s.status !== 'pendente' || acaoEmAndamento !== null} className="flex-1 rounded-xl border border-cream-darker px-3 py-2.5 text-xs font-semibold text-navy hover:border-teal/40">{s.status === 'pendente' ? 'Iniciar análise' : 'Em análise'}</button>
                      <button type="button" disabled={acaoEmAndamento !== null} onClick={() => onAcao(s.id, 'aceita')} className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50"><CheckCircle2 size={14} /> Aceitar</button>
                      <button type="button" disabled={acaoEmAndamento !== null} onClick={() => onAcao(s.id, 'recusada')} className="inline-flex items-center justify-center gap-1 rounded-xl border border-cream-darker px-3 py-2.5 text-xs font-semibold text-gray-500 hover:text-red-600 disabled:opacity-50"><XCircle size={14} /> Recusar</button>
                    </>
                  ) : s.status === 'aceita' ? (
                    <button type="button" onClick={() => onAbrirCaso(s.id)} className="flex w-full items-center justify-between rounded-xl bg-teal-pale px-4 py-3 text-sm font-semibold text-teal hover:bg-teal/15">Abrir minicentral do caso <ArrowRight size={16} /></button>
                  ) : <p className="text-xs text-gray-500">Solicitação finalizada: {formatStatus(s.status)}.</p>}
                </div>
              </article>
            ))}
          </div>
        )}
    </>
  )
}