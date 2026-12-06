import { AlertCircle, CheckCircle2, Clock3, FileCheck2, FilePlus2, History, XCircle } from 'lucide-react'

function iconeEvento(tipo) {
  const chave = String(tipo || '').toLowerCase()
  if (chave === 'erro') return AlertCircle
  if (chave.includes('recusad') || chave.includes('cancelad')) return XCircle
  if (chave.includes('aceit') || chave.includes('confirmad')) return CheckCircle2
  if (chave.includes('document')) return FileCheck2
  if (chave.includes('criad') || chave.includes('enviad')) return FilePlus2
  if (chave.includes('analise') || chave.includes('analis')) return Clock3
  return History
}

function formatarData(valor) {
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return 'Data não disponível'
  return data.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function TimelineAtendimento({ eventos = [], loading = false }) {
  if (loading) return <p className="text-sm text-gray-400">Carregando andamento...</p>
  if (eventos.length === 0) return <p className="text-sm text-gray-400">Nenhum evento registrado.</p>

  return (
    <ol className="space-y-0" aria-label="Histórico do atendimento">
      {eventos.map((evento, indice) => {
        const Icon = iconeEvento(evento.tipo)
        const erro = evento.tipo === 'erro'
        return (
          <li key={evento.id || indice} className="flex gap-3">
            <div className="flex w-9 shrink-0 flex-col items-center">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border ${erro ? 'border-red-200 bg-red-50 text-red-500' : 'border-teal/25 bg-teal-pale text-teal'}`}>
                <Icon size={16} aria-hidden="true" />
              </span>
              {indice < eventos.length - 1 && <span aria-hidden="true" className="my-1 min-h-5 w-0.5 flex-1 rounded-full bg-teal/20" />}
            </div>
            <div className={`min-w-0 flex-1 ${indice < eventos.length - 1 ? 'pb-5' : 'pb-1'}`}>
              <p className="text-sm font-medium leading-relaxed text-navy">{evento.descricao || evento.tipo || 'Movimentação registrada'}</p>
              <p className="mt-1 text-xs text-gray-400">
                {formatarData(evento.criado_em)}
                {evento.ator?.nome ? ` · ${evento.ator.nome}` : ''}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}