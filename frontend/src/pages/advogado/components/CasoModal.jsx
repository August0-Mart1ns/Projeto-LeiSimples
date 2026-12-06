import { useState } from 'react'
import { ChevronDown, ChevronUp, ClipboardList, FileText, History, MessagesSquare, ArrowRight, CheckCircle2 } from 'lucide-react'
import Modal from './Modal'
import { TimelineEventos } from './Timeline'
import { getArea, getDescricao, nomeEstadoDoc } from './utils'

const secoes = [
  { id: 'visao', label: 'Visão do caso', Icon: ClipboardList },
  { id: 'documentos', label: 'Documentos', Icon: FileText },
  { id: 'mensagens', label: 'Mensagens', Icon: MessagesSquare },
  { id: 'historico', label: 'Histórico', Icon: History },
]

export default function CasoModal({ caso, edicoes, eventos = [], onClose, onDocumentos, onMensagens, secaoInicial = 'visao' }) {
  const [expandida, setExpandida] = useState(secaoInicial)
  if (!caso) return null
  const documentos = edicoes[String(caso.id)]?.documentos || []
  const eventosAPI = Array.isArray(caso.historico) ? caso.historico.map((e, i) => ({
    id: e.id ?? `api-${i}`, titulo: e.titulo || e.tipo || 'Movimentação',
    detalhe: e.descricao, data: e.data || e.created_at || e.criado_em,
  })) : []
  const eventosCaso = [...eventosAPI, ...eventos.map((e) => ({ ...e, titulo: e.titulo || e.tipo || 'Movimentação', detalhe: e.detalhe || e.descricao, data: e.data || e.criado_em }))]
  if (!eventosCaso.length && (caso.created_at || caso.data_criacao)) {
    eventosCaso.push({ id: 'criacao', titulo: 'Solicitação registrada', data: caso.created_at || caso.data_criacao })
  }
  return (
    <Modal titulo={`Caso #${caso.id}`} subtitulo={`${caso.cidadao || 'Cidadão'} · ${getArea(caso)}`} onClose={onClose}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-gray-500">{caso.cidade || 'Cidade não informada'}</span>
        <span className="inline-flex items-center gap-2 rounded-full bg-teal-pale px-3 py-1 text-xs font-semibold text-teal"><CheckCircle2 size={14} /> {caso.caso?.status === 'resolvido' ? 'Resolvido' : caso.caso?.status === 'encerrado' ? 'Encerrado' : 'Em atendimento'}</span>
      </div>
      <div className="space-y-3">
        {secoes.map(({ id, label, Icon }) => (
          <section key={id} className="overflow-hidden rounded-2xl border border-cream-darker">
            <button type="button" aria-expanded={expandida === id} onClick={() => setExpandida((prev) => prev === id ? '' : id)} className="flex w-full items-center gap-3 bg-white p-4 text-left text-sm font-semibold text-navy hover:bg-cream/50">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-pale text-teal"><Icon size={17} /></span>
              <span className="flex-1">{label}</span>
              {expandida === id ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>
            {expandida === id && (
              <div className="border-t border-cream-darker bg-cream/30 p-4">
                {id === 'visao' && (
                  <div className="space-y-3 text-sm">
                    <p className="font-semibold text-navy">Descrição da solicitação</p>
                    <p className="whitespace-pre-wrap leading-relaxed text-gray-600">{getDescricao(caso)}</p>
                    {caso.mensagem && <p className="rounded-xl bg-white p-3 text-gray-500"><strong className="text-navy">Mensagem inicial:</strong> {caso.mensagem}</p>}
                    <p className="text-xs text-gray-400">ID #{caso.id} · Área: {getArea(caso)}</p>
                  </div>
                )}
                {id === 'documentos' && (
                  <div className="space-y-3">
                    {!documentos.length ? <p className="text-sm text-gray-500">Nenhum documento cadastrado no retorno da API.</p> : documentos.slice(0, 4).map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 text-sm"><span className="min-w-0 truncate text-navy">{doc.nome}</span><span className="shrink-0 text-xs text-gray-500">{nomeEstadoDoc[doc.status]}</span></div>
                    ))}
                    <button type="button" onClick={() => onDocumentos(caso.id)} className="flex w-full items-center justify-between rounded-xl bg-teal-pale px-4 py-3 text-sm font-semibold text-teal">Gerenciar documentos <ArrowRight size={16} /></button>
                  </div>
                )}
                {id === 'mensagens' && (
                  <div className="space-y-3"><p className="text-sm text-gray-500">Abra a conversa vinculada a este atendimento. As mensagens são salvas no servidor.</p><button type="button" onClick={() => onMensagens(caso.id)} className="flex w-full items-center justify-between rounded-xl bg-teal-pale px-4 py-3 text-sm font-semibold text-teal">Abrir conversa <ArrowRight size={16} /></button></div>
                )}
                {id === 'historico' && <TimelineEventos eventos={eventosCaso} />}
              </div>
            )}
          </section>
        ))}
      </div>
    </Modal>
  )
}