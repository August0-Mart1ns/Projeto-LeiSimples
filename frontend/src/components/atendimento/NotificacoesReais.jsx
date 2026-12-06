import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, X } from 'lucide-react'
import { notificacoesService } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function NotificacoesReais({ tipo = 'cidadao', onNavigate, appearance = 'topbar' }) {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const ref = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [lista, setLista] = useState([])
  const [contagem, setContagem] = useState(0)
  const [erro, setErro] = useState('')
  const carregar = useCallback(async () => {
    if (!usuario) return
    const { data } = await notificacoesService.listar()
    setLista(data.notificacoes || [])
    setContagem(data.nao_lidas || 0)
    setErro('')
  }, [usuario])
  useEffect(() => {
    void carregar().catch(() => setErro('Não foi possível atualizar as notificações.'))
    const timer = window.setInterval(() => { void carregar().catch(() => {}) }, 30000)
    return () => window.clearInterval(timer)
  }, [carregar])
  useEffect(() => {
    if (!aberto) return undefined
    const fora = (e) => { if (!ref.current?.contains(e.target)) setAberto(false) }
    const tecla = (e) => { if (e.key === 'Escape') setAberto(false) }
    document.addEventListener('pointerdown', fora)
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', tecla) }
  }, [aberto])
  function destino(n) {
    // Não navega diretamente para URLs arbitrárias presentes na resposta da API.
    if (tipo === 'advogado') {
      const secao = n.tipo === 'nova_mensagem' ? 'chats' : n.tipo?.startsWith('documento_') ? 'documentos' : 'solicitacoes'
      onNavigate?.(secao, n.solicitacao_id)
    } else {
      if (n.tipo === 'nova_mensagem') navigate(`/painel?secao=mensagens&solicitacao=${encodeURIComponent(n.solicitacao_id || '')}`)
      else if (n.tipo?.startsWith('documento_')) navigate('/painel?aba=documentos')
      else navigate('/painel?aba=atendimentos')
    }
  }
  async function abrir(n) {
    try { if (!n.lido_em) await notificacoesService.marcarLida(n.id); setAberto(false); await carregar(); destino(n) }
    catch { setErro('Não foi possível marcar a notificação como lida.') }
  }
  async function lerTodas() {
    try { await notificacoesService.marcarTodas(); await carregar() }
    catch { setErro('Não foi possível marcar todas como lidas.') }
  }
  return <div ref={ref} className="relative">
    <button type="button" onClick={() => setAberto((v) => !v)} aria-label={`Notificações, ${contagem} não lidas`} aria-expanded={aberto} className={`relative flex h-10 w-10 items-center justify-center rounded-xl ${appearance === 'topbar' ? 'text-white hover:bg-white/10' : 'border border-cream-darker bg-white text-navy'}`}><Bell size={19}/>{contagem > 0 && <span className="absolute -right-1 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-teal px-1 text-[10px] text-white">{contagem > 99 ? '99+' : contagem}</span>}</button>
    {aberto && <section role="dialog" aria-label="Notificações" className="absolute right-0 top-12 z-[70] w-[min(90vw,390px)] overflow-hidden rounded-2xl border border-cream-darker bg-white text-navy shadow-2xl">
      <div className="flex items-center justify-between border-b border-cream-darker p-4"><h2 className="text-sm font-semibold">Notificações</h2><button type="button" aria-label="Fechar" onClick={() => setAberto(false)}><X size={17}/></button></div>
      <div className="max-h-[360px] overflow-y-auto">{lista.length === 0 && <p className="p-5 text-sm text-gray-500">Nenhuma notificação registrada.</p>}{lista.map((n) => <button type="button" key={n.id} onClick={() => abrir(n)} className={`block w-full border-b border-cream-dark px-4 py-3 text-left hover:bg-cream ${!n.lido_em ? 'bg-teal-pale/30' : ''}`}><span className="flex items-start gap-2"><span className="min-w-0 flex-1"><strong className="block text-sm">{n.titulo}</strong><span className="mt-1 block text-xs text-gray-500">{n.descricao}</span><span className="mt-1 block text-[10px] text-gray-400">{n.criado_em ? new Date(n.criado_em).toLocaleString('pt-BR') : ''}</span></span>{!n.lido_em && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-teal"/>}</span></button>)}</div>
      {erro && <p role="alert" className="px-4 py-2 text-xs text-red-600">{erro}</p>}
      <button type="button" onClick={lerTodas} disabled={contagem === 0} className="flex w-full items-center justify-center gap-2 p-3 text-xs font-semibold text-teal disabled:opacity-50"><CheckCheck size={16}/> Marcar todas como lidas</button>
    </section>}
  </div>
}
