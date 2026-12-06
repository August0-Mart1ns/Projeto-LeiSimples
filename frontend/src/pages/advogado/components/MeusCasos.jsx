import { ArrowRight, CheckCircle2, FileText, MessagesSquare, Scale } from 'lucide-react'
import Cabecalho from './Cabecalho'
import { getArea, getDescricao } from './utils'

export default function MeusCasos({ secao, casos, onAbrirCaso, onDocumentos, onMensagens, onMenu }) {
  return (
    <>
      <Cabecalho secao={secao} />
      {!casos.length ? (
        <div className="rounded-[24px] border border-dashed border-cream-darker bg-white p-10 text-center">
          <Scale size={32} className="mx-auto text-teal/50" />
          <p className="mt-4 font-semibold text-navy">Nenhum atendimento vinculado</p>
          <p className="mt-1 text-sm text-gray-400">As solicitações aceitas aparecerão nesta seção.</p>
          <button type="button" onClick={() => onMenu('solicitacoes')} className="mt-5 text-sm font-semibold text-teal hover:underline">Ver solicitações</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {casos.map((caso) => (
            <article key={caso.id} className="rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-teal-pale px-3 py-1 text-xs font-semibold text-teal">{getArea(caso)}</span>
                  <h2 className="mt-4 font-fraunces text-[25px] text-navy">{caso.cidadao || 'Cliente'}</h2>
                  <p className="mt-1 text-xs text-gray-400">{caso.cidade || 'Localidade não informada'} · Caso #{caso.id}</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-teal-pale px-3 py-1 text-xs font-semibold text-teal"><CheckCircle2 size={13} /> {caso.caso?.status === 'resolvido' ? 'Resolvido' : caso.caso?.status === 'encerrado' ? 'Encerrado' : 'Em atendimento'}</span>
              </div>
              <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-gray-500">{getDescricao(caso)}</p>
              <button type="button" onClick={() => onAbrirCaso(caso.id)} className="mt-5 flex w-full items-center justify-between rounded-xl bg-teal-pale px-4 py-3 text-sm font-semibold text-teal hover:bg-teal/15">Abrir minicentral do caso <ArrowRight size={16} /></button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => onDocumentos(caso.id)} className="flex items-center justify-between rounded-2xl border border-cream-darker bg-cream/50 p-4 text-left text-sm font-semibold text-navy hover:border-teal/30">Documentos <FileText size={17} className="text-teal" /></button>
                <button type="button" onClick={() => onMensagens(caso.id)} className="flex items-center justify-between rounded-2xl border border-cream-darker bg-cream/50 p-4 text-left text-sm font-semibold text-navy hover:border-teal/30">Abrir chat <MessagesSquare size={17} className="text-teal" /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}