import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, MessagesSquare, Search, Send } from 'lucide-react'
import { mensagensService } from '@/services/api'
import { useAuth } from '@/context/AuthContext'

const formatar = (valor) => valor ? new Date(valor).toLocaleString('pt-BR') : ''
export default function ChatAtendimentos({ solicitacaoInicialId, onAbrirCaso }) {
  const { usuario } = useAuth()
  const [conversas, setConversas] = useState([])
  const [idSelecionado, setIdSelecionado] = useState(solicitacaoInicialId ? String(solicitacaoInicialId) : '')
  const [mensagens, setMensagens] = useState([])
  const [busca, setBusca] = useState('')
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [soLeitura, setSoLeitura] = useState(false)

  const carregarConversas = useCallback(async () => {
    const { data } = await mensagensService.conversas()
    const lista = data.conversas || []
    setConversas(lista)
    setIdSelecionado((antigo) => {
      if (solicitacaoInicialId && lista.some((c) => String(c.solicitacao_id) === String(solicitacaoInicialId))) return String(solicitacaoInicialId)
      return lista.some((c) => String(c.solicitacao_id) === antigo) ? antigo : String(lista[0]?.solicitacao_id || '')
    })
  }, [solicitacaoInicialId])
  useEffect(() => {
    let vivo = true
    setCarregando(true)
    carregarConversas().catch((e) => { if (vivo) setErro(e.response?.data?.erro || 'Não foi possível carregar as conversas.') })
      .finally(() => { if (vivo) setCarregando(false) })
    return () => { vivo = false }
  }, [carregarConversas])

  const carregarMensagens = useCallback(async () => {
    if (!idSelecionado) { setMensagens([]); return }
    const { data } = await mensagensService.listar(idSelecionado)
    const lista = data.mensagens || []
    setMensagens(lista)
    setSoLeitura(false)
    // Marca apenas mensagens recebidas; o servidor confirma autorização a cada operação.
    const recebidas = lista.filter((m) => !m.lido_em && m.remetente_id !== usuario?.id)
    if (recebidas.length) {
      await Promise.allSettled(recebidas.map((m) => mensagensService.marcarLida(m.id)))
      setMensagens((atuais) => atuais.map((m) => recebidas.some((r) => r.id === m.id) ? { ...m, lido_em: m.lido_em || new Date().toISOString() } : m))
      void carregarConversas().catch(() => {})
    }
  }, [idSelecionado, usuario?.id, carregarConversas])
  useEffect(() => {
    if (!idSelecionado) return undefined
    setErro('')
    void carregarMensagens().catch((e) => setErro(e.response?.data?.erro || 'Erro ao carregar mensagens.'))
    const intervalo = window.setInterval(() => {
      void carregarMensagens().catch(() => {})
      void carregarConversas().catch(() => {})
    }, 12000)
    return () => window.clearInterval(intervalo)
  }, [idSelecionado, carregarMensagens, carregarConversas])
  useEffect(() => { if (solicitacaoInicialId) setIdSelecionado(String(solicitacaoInicialId)) }, [solicitacaoInicialId])

  async function enviar(event) {
    event.preventDefault()
    const conteudo = texto.trim()
    if (!idSelecionado || !conteudo || enviando || soLeitura) return
    setEnviando(true); setErro('')
    try {
      await mensagensService.enviar(idSelecionado, conteudo)
      setTexto('')
      try {
        await carregarMensagens()
        await carregarConversas()
      } catch { setErro('Mensagem enviada. Não foi possível atualizar a conversa; aguarde ou recarregue a página.') }
    } catch (e) {
      if (e.response?.status === 409) setSoLeitura(true)
      setErro(e.response?.data?.erro || 'Não foi possível enviar a mensagem.')
    } finally { setEnviando(false) }
  }
  const selecionada = conversas.find((c) => String(c.solicitacao_id) === idSelecionado)
  const filtradas = useMemo(() => conversas.filter((c) => `${c.participante} ${c.assunto} ${c.solicitacao_id}`.toLowerCase().includes(busca.toLowerCase().trim())), [conversas, busca])
  return (
    <section className="grid min-h-[560px] overflow-hidden rounded-[24px] border border-cream-darker bg-white shadow-sm lg:grid-cols-[310px_1fr]">
      <aside className="border-b border-cream-darker lg:border-b-0 lg:border-r">
        <div className="border-b border-cream-darker p-4"><label className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2.5"><Search size={16} className="text-gray-400" /><span className="sr-only">Buscar conversa</span><input value={busca} onChange={(e) => setBusca(e.target.value)} className="min-w-0 w-full bg-transparent text-sm outline-none" placeholder="Buscar conversa..." /></label></div>
        {carregando && <p className="p-5 text-sm text-gray-500">Carregando conversas...</p>}
        {!carregando && filtradas.length === 0 && <p className="p-5 text-sm text-gray-500">Nenhum atendimento com conversa disponível.</p>}
        {filtradas.map((c) => (
          <button type="button" key={c.solicitacao_id} onClick={() => setIdSelecionado(String(c.solicitacao_id))} className={`flex w-full items-start gap-3 border-b border-cream-dark p-4 text-left transition ${idSelecionado === String(c.solicitacao_id) ? 'bg-teal-pale' : 'hover:bg-cream/60'}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal font-semibold text-white">{(c.participante || 'P').charAt(0)}</span>
            <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><span className="truncate text-sm font-semibold text-navy">{c.participante}</span>{c.nao_lidas > 0 && <span className="rounded-full bg-teal px-2 text-xs text-white">{c.nao_lidas}</span>}</span><span className="mt-1 block truncate text-xs text-gray-500">#{String(c.solicitacao_id).slice(0, 8)} · {c.assunto}</span></span>
          </button>
        ))}
      </aside>
      <div className="flex min-h-[520px] min-w-0 flex-col">
        {selecionada ? <>
          <div className="flex items-center justify-between gap-3 border-b border-cream-darker p-4"><div className="min-w-0"><h3 className="font-semibold text-navy">{selecionada.participante}</h3><p className="truncate text-xs text-gray-500">Atendimento #{String(idSelecionado).slice(0, 8)} · {selecionada.assunto}</p></div>{onAbrirCaso && <button type="button" onClick={() => onAbrirCaso(idSelecionado)} className="rounded-lg p-2 text-teal" aria-label="Abrir detalhes do caso"><ArrowUpRight size={18}/></button>}</div>
          <div className="max-h-[440px] min-h-[360px] flex-1 space-y-3 overflow-y-auto bg-cream/40 p-5" aria-live="polite">
            {!mensagens.length && <p className="text-center text-sm text-gray-500">Nenhuma mensagem neste atendimento.</p>}
            {mensagens.map((m) => { const minha = m.remetente_id === usuario?.id; const sistema = m.remetente_id == null; return sistema ? <p key={m.id} className="mx-auto max-w-md rounded-xl bg-white p-3 text-center text-xs text-gray-500">{m.conteudo}</p> : <div key={m.id} className={`flex ${minha ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] rounded-2xl p-3 text-sm ${minha ? 'bg-teal text-white' : 'border border-cream-darker bg-white text-navy'}`}><p className="whitespace-pre-wrap break-words">{m.conteudo}</p><p className={`mt-1 text-[10px] ${minha ? 'text-white/70' : 'text-gray-400'}`}>{m.tipo === 'automatica' ? 'Automática · ' : ''}{formatar(m.criado_em)}</p></div></div> })}
          </div>
          {erro && <p role="alert" className="px-4 py-2 text-sm text-red-600">{erro}</p>}
          {soLeitura && <p className="px-4 py-2 text-xs text-gray-500">Este atendimento está concluído. A conversa é somente leitura.</p>}
          <form onSubmit={enviar} className="flex gap-2 border-t border-cream-darker p-4"><input value={texto} onChange={(e) => setTexto(e.target.value)} disabled={enviando || soLeitura} maxLength={4000} placeholder="Escreva uma mensagem..." className="min-w-0 flex-1 rounded-xl border border-cream-darker px-4 py-3 text-sm outline-none focus:border-teal" /><button type="submit" disabled={!texto.trim() || enviando || soLeitura} aria-label="Enviar mensagem" className="rounded-xl bg-teal px-4 text-white disabled:opacity-50"><Send size={18}/></button></form>
        </> : <div className="flex flex-1 flex-col items-center justify-center gap-2 text-gray-400"><MessagesSquare size={30}/><p>Selecione uma conversa para continuar.</p>{erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}</div>}
      </div>
    </section>
  )
}
