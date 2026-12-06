import { CheckCircle2, Clock3, FilePlus2, RefreshCcw, Upload } from 'lucide-react'
const tipos = { solicitado: 'Solicitado', enviado: 'Enviado', em_analise: 'Em revisão', aprovado: 'Aprovado', reenvio_solicitado: 'Reenvio solicitado' }
export default function ProgressoDocumento({status}) {
  const final = status === 'aprovado' || status === 'reenvio_solicitado'
  const etapas = [ {id:'solicitado', Icon:FilePlus2}, {id:'enviado',Icon:Upload},{id:'em_analise',Icon:Clock3},{id:final ? status : 'aprovado', Icon:status==='reenvio_solicitado'?RefreshCcw:CheckCircle2} ]
  const indice = status === 'solicitado' ? 0 : status === 'em_analise' ? 2 : final ? 3 : 1
  return <div className="rounded-xl border border-cream-darker bg-white p-3"><div className="flex items-center justify-between gap-2"><h4 className="text-xs font-semibold text-navy">Acompanhamento do documento</h4><span className="text-xs text-gray-500">{tipos[status] || 'Arquivo enviado'}</span></div><ol className="mt-4 grid grid-cols-4 gap-1">{etapas.map(({id,Icon},i) => <li key={`${i}-${id}`} className="flex flex-col items-center gap-2 text-center"><span className={`flex h-9 w-9 items-center justify-center rounded-full border ${i<=indice ? 'border-teal bg-teal-pale text-teal' : 'border-cream-darker bg-cream text-gray-400'}`}><Icon size={16}/></span><span className="text-[10px] text-gray-500">{tipos[id]}</span></li>)}</ol></div>
}
