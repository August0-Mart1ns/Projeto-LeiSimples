import { ArrowRight, CheckCircle2, Clock3, FileText, Inbox, Scale } from 'lucide-react'
import Cabecalho from './Cabecalho'
import { formatStatus, getArea, getDescricao } from './utils'

export default function VisaoGeral({ secao, solicitacoes, casos, loading, edicoes, onMenu, onAbrirCaso }) {
  const pendentes = solicitacoes.filter((s) => s.status === 'pendente')
  const totalDocumentos = casos.reduce((total, c) => total + (edicoes[String(c.id)]?.documentos || []).filter((d) => ['em_analise','solicitado','reenvio_solicitado'].includes(d.status)).length, 0)
  const ativos = casos.filter((c) => !['resolvido','encerrado'].includes(c.caso?.status))
  const metrics = [
    { label: 'Solicitações novas', valor: pendentes.length, Icon: Inbox, cor: 'text-gold bg-gold-pale' },
    { label: 'Casos ativos', valor: ativos.length, Icon: Scale, cor: 'text-teal bg-teal-pale' },
    { label: 'Docs. pendentes', valor: totalDocumentos, Icon: FileText, cor: 'text-navy bg-cream-dark' },
    { label: 'Em análise', valor: solicitacoes.filter((s) => s.status === 'em_analise').length, Icon: Clock3, cor: 'text-gold bg-gold-pale' },
  ]

  return (
    <>
      <Cabecalho secao={secao} />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, valor, Icon, cor }) => <article key={label} className="rounded-[22px] border border-cream-darker bg-white p-5 shadow-sm"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${cor}`}><Icon size={19} /></span><div className="mt-3 font-fraunces text-[32px] font-semibold text-navy">{valor}</div><div className="mt-1 text-sm text-gray-500">{label}</div></article>)}
      </div>
      <section className="mb-5 rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-[18px] font-semibold text-navy">Precisam da sua atenção</h2><button type="button" onClick={() => onMenu('solicitacoes')} className="text-xs font-semibold text-teal hover:underline">Abrir solicitações</button></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <button type="button" onClick={() => onMenu('solicitacoes')} className="rounded-xl bg-cream/50 p-4 text-left text-sm text-navy hover:bg-teal-pale/40">{pendentes.length} solicitação(ões) nova(s)</button>
          <button type="button" onClick={() => onMenu('documentos')} className="rounded-xl bg-cream/50 p-4 text-left text-sm text-navy hover:bg-teal-pale/40">{totalDocumentos} documento(s) pendente(s)</button>
          <button type="button" onClick={() => onMenu('casos')} className="rounded-xl bg-cream/50 p-4 text-left text-sm text-navy hover:bg-teal-pale/40">{ativos.length} atendimento(s) ativo(s)</button>
        </div>
      </section>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-3"><div><h2 className="text-[18px] font-semibold text-navy">Atividade de solicitações</h2><p className="mt-1 text-sm text-gray-400">Resumo dos registros disponíveis (não é log de eventos).</p></div><button type="button" onClick={() => onMenu('solicitacoes')} className="text-sm font-semibold text-teal hover:underline">Ver todas</button></div>
          <div className="space-y-3">{solicitacoes.slice(0, 4).map((item) => <button key={item.id} type="button" onClick={() => item.status === 'aceita' ? onAbrirCaso(item.id) : onMenu('solicitacoes')} className="flex w-full items-center gap-4 rounded-2xl border border-cream-dark bg-cream/40 p-4 text-left hover:border-teal/30 hover:bg-teal-pale/40"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-teal"><CheckCircle2 size={18} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-navy">Solicitação #{item.id} · {item.cidadao || 'Cidadão'}</span><span className="mt-0.5 block truncate text-xs text-gray-500">{getArea(item)} · {formatStatus(item.status)} · {getDescricao(item)}</span></span><ArrowRight size={17} className="shrink-0 text-teal" /></button>)}
          {!loading && !solicitacoes.length && <p className="rounded-2xl border border-dashed border-cream-darker p-7 text-center text-sm text-gray-400">Nenhuma solicitação disponível.</p>}
          </div>
        </section>
      </div>
    </>
  )
}