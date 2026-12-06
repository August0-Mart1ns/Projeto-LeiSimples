import { useEffect, useMemo, useState } from 'react'
import { Download, FileText, Upload } from 'lucide-react'
import { documentosService } from '@/services/api'
import ProgressoDocumento from './ProgressoDocumento'
import { baixarArquivo, lerArquivoBase64 } from '@/utils/arquivos'
const max = 5 * 1024 * 1024
const aceita = ['application/pdf','image/png','image/jpeg','image/webp','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
export default function PedidosDocumentoCidadao({ solicitacoes = [], casoId }) {
  const [pedidosPorSolicitacao, setPedidos] = useState({})
  const [arquivoPorPedido, setArquivo] = useState({})
  const [eventos, setEventos] = useState({})
  const [ocupado, setOcupado] = useState('')
  const [erro, setErro] = useState('')
  const aceitas = useMemo(() => solicitacoes.filter((s) => s.status === 'aceita' && String(s.caso_id || s.caso?.id) === String(casoId)), [solicitacoes, casoId])
  const ids = aceitas.map((s) => String(s.id)).join(',')
  async function carregar(lista = aceitas) {
    const r = await Promise.allSettled(lista.map((s) => documentosService.listar(s.id)))
    setPedidos((prev) => ({ ...prev, ...Object.fromEntries(r.map((v,i) => [String(lista[i].id), v.status === 'fulfilled' ? v.value.data : { erro: v.reason?.response?.data?.erro || 'Falha ao carregar' }])) }))
  }
  useEffect(() => {
    if (!ids) { setPedidos({}); return undefined }
    const lista = aceitas
    let vivo = true
    Promise.allSettled(lista.map((s) => documentosService.listar(s.id))).then((r) => { if (vivo) setPedidos(Object.fromEntries(r.map((v,i) => [String(lista[i].id), v.status === 'fulfilled' ? v.value.data : { erro: 'Falha ao carregar pedidos' }]))) })
    return () => { vivo = false }
  }, [ids, casoId, aceitas])
  async function enviar(s, pedido) {
    const arquivo = arquivoPorPedido[pedido.id]
    if (!arquivo) return
    if (arquivo.size > max || !aceita.includes(arquivo.type)) { setErro('Escolha arquivo válido de até 5 MB (PDF, imagem, TXT, DOC ou DOCX).'); return }
    setOcupado(pedido.id); setErro('')
    try {
      const base64 = await lerArquivoBase64(arquivo)
      await documentosService.enviar(s.id, pedido.id, { nome: arquivo.name, tipo_mime: arquivo.type, conteudo_base64: base64 })
      setArquivo((a) => ({ ...a, [pedido.id]: null }))
      try { await carregar() } catch { setErro('Documento enviado. Não foi possível atualizar a lista; recarregue para visualizar.') }
    } catch (e) { setErro(e.response?.data?.erro || 'Não foi possível enviar documento.') }
    finally { setOcupado('') }
  }
  async function mostrarHistorico(id) {
    if (eventos[id]) { setEventos((x) => ({...x,[id]:null})); return }
    try { const {data} = await documentosService.eventos(id); setEventos((x) => ({...x,[id]:data.eventos || []})) }
    catch (e) { setErro(e.response?.data?.erro || 'Não foi possível carregar histórico.') }
  }
  async function baixar(id) {
    try { const {data} = await documentosService.arquivo(id); baixarArquivo(data.documento) }
    catch (e) { setErro(e.response?.data?.erro || 'Arquivo indisponível.') }
  }
  if (aceitas.length === 0) return <p className="mt-5 text-xs text-gray-500">Não existem solicitações de documentos de advogados para este caso.</p>
  return <section className="mt-6 border-t border-cream-darker pt-5"><h3 className="mb-2 font-semibold text-navy">Documentos solicitados pelo advogado</h3><p className="mb-4 text-xs text-gray-500">Pedidos formais possuem estados de revisão e reenvio. Seus anexos gerais aparecem na lista acima.</p>{erro && <p role="alert" className="mb-3 text-sm text-red-600">{erro}</p>}
    {aceitas.map((s) => <div key={s.id} className="mb-4 rounded-xl border border-cream-darker p-4"><p className="mb-3 text-xs font-semibold text-gray-500">Atendimento com {s.advogado?.nome || 'advogado'} · #{String(s.id).slice(0,8)}</p>
      {pedidosPorSolicitacao[String(s.id)]?.erro && <p className="text-sm text-red-600">{pedidosPorSolicitacao[String(s.id)].erro}</p>}
      {(pedidosPorSolicitacao[String(s.id)]?.documentos || []).length === 0 && <p className="text-sm text-gray-500">Nenhum documento solicitado.</p>}
      {(pedidosPorSolicitacao[String(s.id)]?.documentos || []).map((d) => <article key={d.id} className="mb-3 rounded-xl bg-cream/50 p-4 last:mb-0"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="flex items-center gap-2 text-sm font-semibold text-navy"><FileText size={16} className="text-teal" />{d.nome}</p>{d.observacao && <p className="mt-1 text-xs text-gray-500">{d.observacao}</p>}</div><button type="button" onClick={() => mostrarHistorico(d.id)} className="text-xs font-semibold text-teal">{eventos[d.id] ? 'Ocultar histórico' : 'Ver histórico'}</button></div>
        <div className="mt-3"><ProgressoDocumento status={d.status} /></div>
        {eventos[d.id] && <ol className="mt-2 space-y-1 text-xs text-gray-500">{eventos[d.id].map((e) => <li key={e.id}>{new Date(e.criado_em).toLocaleString('pt-BR')} · {e.descricao || e.tipo}</li>)}</ol>}
        <div className="mt-3 flex flex-wrap items-center gap-2">{d.arquivo && <button type="button" onClick={() => baixar(d.arquivo.id)} className="btn-outline flex items-center gap-2 px-3 py-2 text-xs"><Download size={14}/> Baixar arquivo enviado</button>}
          {['solicitado','reenvio_solicitado'].includes(d.status) && <><input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.doc,.docx" aria-label={`Escolher arquivo para ${d.nome}`} onChange={(e) => setArquivo((a) => ({...a,[d.id]:e.target.files?.[0] || null}))} className="input min-w-0 max-w-full text-xs"/><button type="button" disabled={ocupado === d.id || !arquivoPorPedido[d.id]} onClick={() => enviar(s,d)} className="btn-primary flex items-center gap-2 px-3 py-2 text-xs disabled:opacity-50"><Upload size={14}/> {ocupado === d.id ? 'Enviando...' : 'Enviar documento'}</button></>}
        </div>
      </article>)}
    </div>)}
  </section>
}
