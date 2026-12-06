import { CheckCircle2, Clock3, FileCheck2, FilePlus2, RotateCcw, Search, Upload } from 'lucide-react'
import { formatDate, nomeEstadoDoc } from './utils'

const sequencias = {
  solicitado: ['solicitado', 'recebido', 'em_analise', 'aprovado'],
  recebido: ['solicitado', 'recebido', 'em_analise', 'aprovado'],
  em_analise: ['solicitado', 'recebido', 'em_analise', 'aprovado'],
  aprovado: ['solicitado', 'recebido', 'em_analise', 'aprovado'],
  reenvio_solicitado: ['solicitado', 'recebido', 'em_analise', 'reenvio_solicitado'],
  reenviado: ['solicitado', 'recebido', 'em_analise', 'reenvio_solicitado'],
}
const icones = { solicitado: FilePlus2, recebido: Upload, em_analise: Search, aprovado: CheckCircle2, reenvio_solicitado: RotateCcw, reenviado: FileCheck2 }

// Fluxos alternativos: APROVADO ou CORREÇÃO SOLICITADA, jamais ambos como sequência obrigatória.
export function TimelineDocumento({ status }) {
  const etapas = sequencias[status] || sequencias.solicitado
  const indice = etapas.indexOf(status)
  return (
    <div>
      <div className="flex items-start justify-between gap-1 overflow-x-auto pb-2">
        {etapas.map((etapa, i) => {
          const Icon = icones[etapa]
          const concluida = i <= indice
          return (
            <div key={etapa} className="flex min-w-0 flex-1 items-start">
              <div className="flex min-w-[60px] flex-1 flex-col items-center gap-2 text-center">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${concluida ? 'border-teal bg-teal-pale text-teal' : 'border-cream-darker bg-white text-gray-400'}`}>
                  <Icon size={18} />
                </span>
                <span className={`text-[10px] leading-snug sm:text-xs ${concluida ? 'font-semibold text-navy' : 'text-gray-400'}`}>{nomeEstadoDoc[etapa]}</span>
              </div>
              {i < etapas.length - 1 && <div className={`mt-5 h-0.5 w-4 shrink-0 sm:w-8 ${i < indice ? 'bg-teal' : 'bg-cream-darker'}`} />}
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-gray-400">Indicador visual de fase, não um histórico auditável de envios.</p>
    </div>
  )
}

export function TimelineEventos({ eventos = [] }) {
  if (!eventos.length) return <p className="rounded-xl bg-cream px-4 py-3 text-sm text-gray-500">Nenhum evento disponibilizado para este caso.</p>
  return (
    <ol className="space-y-0">
      {eventos.map((evento, i) => (
        <li key={evento.id || `${i}-${evento.titulo || evento.tipo || 'Movimentação'}`} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-teal/20 bg-teal-pale text-teal"><Clock3 size={17} /></span>
            {i !== eventos.length - 1 && <span className="my-1 min-h-7 w-0.5 flex-1 bg-teal/20" />}
          </div>
          <div className="pb-5">
            <p className="text-sm font-semibold text-navy">{evento.titulo || evento.tipo || 'Movimentação'}</p>
            {(evento.detalhe || evento.descricao) && <p className="mt-1 text-xs text-gray-500">{evento.detalhe || evento.descricao}</p>}
            {(evento.data || evento.criado_em) && <p className="mt-1 text-xs text-gray-400">{formatDate(evento.data || evento.criado_em)}</p>}
            {evento.demonstrativo && <p className="mt-1 text-[11px] text-gold">Ação desta sessão (não persistida)</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}