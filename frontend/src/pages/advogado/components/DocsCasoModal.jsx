import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, Eye, FilePlus2, FileText, RefreshCw, RotateCcw } from 'lucide-react'
import { documentosService } from '@/services/api'
import Modal from './Modal'
import { TimelineDocumento, TimelineEventos } from './Timeline'
import { getArea, nomeEstadoDoc } from './utils'

export default function DocumentosCasoModal({ caso, onClose, onVoltarCaso, onAtualizar, onVisualizar }) {
  const [pedidos, setPedidos] = useState([])
  const [avulsos, setAvulsos] = useState([])
  const [selecionado, setSelecionado] = useState('')
  const [eventos, setEventos] = useState([])
  const [nome, setNome] = useState('')
  const [observacao, setObservacao] = useState('')
  const [mostraForm, setMostraForm] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState('')
  const [motivo, setMotivo] = useState('')
  const atualizar = useCallback(async () => {
    const { data } = await documentosService.listar(caso.id)
    setPedidos(data.documentos || [])
    setAvulsos(data.arquivos_avulsos || [])
  }, [caso.id])
  useEffect(() => {
    if (!caso?.id) return
    const sincronizar = () => { void atualizar().catch((e) => setErro(e.response?.data?.erro || 'Falha ao atualizar documentos.')) }
    const sincronizarAoVoltar = () => { if (document.visibilityState === 'visible') sincronizar() }
    sincronizar()
    const intervalo = window.setInterval(sincronizar, 15000)
    window.addEventListener('focus', sincronizar)
    document.addEventListener('visibilitychange', sincronizarAoVoltar)
    return () => {
      window.clearInterval(intervalo)
      window.removeEventListener('focus', sincronizar)
      document.removeEventListener('visibilitychange', sincronizarAoVoltar)
    }
  }, [caso?.id, atualizar])
  useEffect(() => {
    if (!selecionado) { setEventos([]); return }
    void documentosService.eventos(selecionado).then(({data}) => setEventos(data.eventos || [])).catch(() => setEventos([]))
  }, [selecionado, pedidos])
  if (!caso) return null
  const pedido = pedidos.find((d) => d.id === selecionado) || pedidos[0]
  async function executar(fn) {
    setOcupado(true); setErro('')
    try {
      await fn()
      setMostraForm(false); setNome(''); setObservacao(''); setMotivo('')
      try { await atualizar(); await onAtualizar?.() }
      catch { setErro('Operação concluída, mas a atualização da lista falhou. Reabra os documentos para consultar.') }
    } catch (e) { setErro(e.response?.data?.erro || e.message || 'Não foi possível concluir a operação.') }
    finally { setOcupado(false) }
  }
  return <Modal largo titulo={`Documentos · Atendimento #${String(caso.id).slice(0,8)}`} subtitulo={`${caso.cidadao || 'Cidadão'} · ${getArea(caso)}`} onClose={onClose}>
    <button type="button" onClick={() => onVoltarCaso(caso.id)} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft size={16}/> Voltar ao caso</button>
    {erro && <p role="alert" className="mb-4 text-sm text-red-600">{erro}</p>}
    <div className="grid gap-5 md:grid-cols-[260px_1fr]">
      <aside className="space-y-2"><h3 className="mb-3 text-sm font-semibold text-navy">Pedidos de documentos</h3>
        {pedidos.map((d) => <button type="button" key={d.id} onClick={() => setSelecionado(d.id)} className={`w-full rounded-xl border p-3 text-left ${pedido?.id === d.id ? 'border-teal bg-teal-pale/40' : 'border-cream-darker'}`}><span className="flex items-center gap-2 text-sm font-medium text-navy"><FileText size={15}/>{d.nome}</span><small className="text-gray-500">{nomeEstadoDoc[d.status] || d.status}</small></button>)}
        {!pedidos.length && <p className="text-xs text-gray-500">Nenhum pedido cadastrado.</p>}
        <button type="button" disabled={['resolvido','encerrado'].includes(caso.caso?.status)} onClick={() => setMostraForm((v) => !v)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-teal p-3 text-sm font-semibold text-white"><FilePlus2 size={16}/> Solicitar documento</button>
        {mostraForm && <form onSubmit={(e) => { e.preventDefault(); void executar(() => documentosService.solicitar(caso.id, nome.trim(), observacao.trim() || null)) }} className="space-y-2 rounded-xl border border-cream-darker p-3"><input required minLength={3} maxLength={180} className="input w-full" placeholder="Nome do documento" value={nome} onChange={(e) => setNome(e.target.value)}/><textarea className="input w-full" maxLength={1000} placeholder="Orientações (opcional)" value={observacao} onChange={(e) => setObservacao(e.target.value)}/><button disabled={ocupado} className="rounded-xl bg-navy px-3 py-2 text-sm text-white">Confirmar pedido</button></form>}
      </aside>
      <div className="min-w-0 rounded-2xl border border-cream-darker p-4 sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-3"><h3 className="font-semibold text-navy">{pedido?.nome || 'Documentos do atendimento'}</h3><button type="button" disabled={atualizando} onClick={async () => { setAtualizando(true); try { await atualizar() } catch (e) { setErro(e.response?.data?.erro || 'Falha ao atualizar documentos.') } finally { setAtualizando(false) } }} className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-cream-darker px-3 py-2 text-xs text-navy disabled:opacity-60"><RefreshCw size={14} className={atualizando ? 'animate-spin' : ''}/> Atualizar</button></div>
        {pedido ? <><p className="mt-1 text-xs text-gray-500">Estado atual: {nomeEstadoDoc[pedido.status] || pedido.status}</p><p className="my-3 text-xs text-gray-500">{pedido.observacao}</p><TimelineDocumento status={pedido.status}/>
          <div className="my-4 flex flex-wrap gap-2"><button type="button" disabled={!pedido.arquivo} onClick={() => onVisualizar(pedido.arquivo)} className="inline-flex items-center gap-2 rounded-xl border border-cream-darker p-3 text-xs disabled:opacity-40"><Eye size={16}/> Visualizar arquivo</button>{pedido.status === 'em_analise' && <><button disabled={ocupado} onClick={() => void executar(() => documentosService.revisar(pedido.id, 'aprovado'))} className="inline-flex items-center gap-2 rounded-xl bg-teal-pale p-3 text-xs font-semibold text-teal"><CheckCircle2 size={16}/> Aprovar</button><button disabled={ocupado} onClick={() => { setMotivo((v) => v || ' '); }} className="inline-flex items-center gap-2 rounded-xl border border-gold/30 p-3 text-xs text-gold"><RotateCcw size={16}/> Solicitar reenvio</button></>}</div>
          {motivo && <form onSubmit={(e) => { e.preventDefault(); void executar(() => documentosService.revisar(pedido.id, 'reenvio_solicitado', motivo.trim())) }} className="mb-4 flex flex-wrap gap-2"><input required minLength={5} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Motivo da correção (obrigatório)" className="input min-w-0 flex-1"/><button disabled={ocupado || motivo.trim().length < 5} className="btn-primary text-xs">Confirmar</button></form>}
          <h4 className="mt-5 mb-2 text-sm font-semibold text-navy">Histórico do documento</h4><TimelineEventos eventos={eventos.map((e) => ({...e, titulo: nomeEstadoDoc[e.tipo] || e.tipo, detalhe: e.descricao, data: e.criado_em}))}/>
        </> : <p className="text-sm text-gray-500">Solicite um documento para acompanhar seu envio e revisão.</p>}
        {!!avulsos.length && <div className="mt-6 border-t border-cream-darker pt-4"><h4 className="mb-2 text-sm font-semibold text-navy">Outros arquivos anexados ao caso</h4>{avulsos.map((a) => <button key={a.id} type="button" onClick={() => onVisualizar({id:a.id,nome:a.nome,tipo_mime:a.tipo_mime})} className="mb-2 flex w-full items-center gap-2 rounded-xl bg-cream p-3 text-left text-xs text-teal"><FileText size={16}/>{a.nome}</button>)}</div>}
      </div>
    </div>
  </Modal>
}
