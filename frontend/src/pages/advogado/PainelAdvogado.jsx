import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { XCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { solicitacoesService, documentosService } from '@/services/api'
import TopbarAdvogado from '../advogado/components/TopBar'
import MeuPerfil from '../advogado/components/MeuPerfil'

import Sidebar from '../advogado/components/Sidebar'
import VisaoGeral from '../advogado/components/VisaoGeral'
import Solicitacoes from '../advogado/components/Solicitacoes'
import MeusCasos from '../advogado/components/MeusCasos'
import Documentos from '../advogado/components/Documentos'
import Mensagens from '../advogado/components/Mensagens'
import CasoModal from '../advogado/components/CasoModal'
import DocumentosCasoModal from '../advogado/components/DocsCasoModal'
import PreviewDocumentoModal from '../advogado/components/PreDocsModal'
import { titulosSecoes } from '../advogado/components/config'

// Página contêiner: busca e ações da API, navegação, estado dos modais.
// Seções e layouts ficam em componentes separados, prontos para seus arquivos.
export default function PainelAdvogado() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { usuario, logout } = useAuth()
  const [menuAtivo, setMenuAtivo] = useState(() => ['geral','solicitacoes','casos','documentos','chats','perfil'].includes(params.get('secao')) ? params.get('secao') : 'geral')
  const [solicitacoes, setSolicitacoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [acaoEmAndamento, setAcaoEmAndamento] = useState(null)
  const [docsPorCaso, setDocsPorCaso] = useState({})
  const [eventosPorCaso, setEventosPorCaso] = useState({})
  const [arquivoPreview, setArquivoPreview] = useState(null)
  const [modal, setModal] = useState(null) // { tipo, id, docId?, secao? }
  const [casoChatAtivo, setCasoChatAtivo] = useState(null)

  useEffect(() => {
    if (params.get('secao') === 'chats' && params.get('caso')) setCasoChatAtivo(params.get('caso'))
  }, [params])
  useEffect(() => {
    let montado = true
    solicitacoesService.listar()
      .then(({ data }) => { if (montado) setSolicitacoes(Array.isArray(data?.solicitacoes) ? data.solicitacoes : []) })
      .catch((err) => { if (montado) setErro(err.response?.data?.erro || 'Não foi possível carregar as solicitações.') })
      .finally(() => { if (montado) setLoading(false) })
    return () => { montado = false }
  }, [])

  const pendentes = useMemo(() => solicitacoes.filter((s) => s.status === 'pendente'), [solicitacoes])
  const casosAceitos = useMemo(() => solicitacoes.filter((s) => s.status === 'aceita'), [solicitacoes])
  const casoModal = casosAceitos.find((item) => String(item.id) === String(modal?.id))
  const secao = titulosSecoes[menuAtivo] || titulosSecoes.geral

  const atualizarDocs = useCallback(async (casos = []) => {
    if (!casos.length) { setDocsPorCaso({}); return }
    const resultados = await Promise.allSettled(casos.map((caso) => documentosService.listar(caso.id)))
    setDocsPorCaso((anterior) => ({ ...anterior, ...Object.fromEntries(resultados.map((r, i) => [String(casos[i].id), r.status === 'fulfilled' ? r.value.data : anterior[String(casos[i].id)]])) }))
  }, [])
  useEffect(() => {
    const aceitos = solicitacoes.filter((s) => s.status === 'aceita')
    if (!aceitos.length) { setDocsPorCaso({}); return }
    const atualizar = () => { void atualizarDocs(aceitos) }
    const atualizarAoVoltar = () => {
      if (document.visibilityState === 'visible') atualizar()
    }
    atualizar()
    const intervalo = window.setInterval(atualizar, 15000)
    window.addEventListener('focus', atualizar)
    document.addEventListener('visibilitychange', atualizarAoVoltar)
    return () => {
      window.clearInterval(intervalo)
      window.removeEventListener('focus', atualizar)
      document.removeEventListener('visibilitychange', atualizarAoVoltar)
    }
  }, [solicitacoes, atualizarDocs])
  useEffect(() => {
    if (modal?.tipo !== 'caso' || !modal.id) return
    void solicitacoesService.eventos(modal.id).then(({data}) => setEventosPorCaso((v) => ({...v,[String(modal.id)]:data.eventos || []}))).catch(() => {})
  }, [modal?.tipo, modal?.id])
  function sincronizarSolicitacoes() {
    return solicitacoesService.listar().then(({data}) => setSolicitacoes(data.solicitacoes || []))
  }
  const fecharModal = useCallback(() => setModal(null), [])
  const abrirCaso = useCallback((id, secaoInicial = 'visao') => setModal({ tipo: 'caso', id, secao: secaoInicial }), [])
  const abrirDocumentos = useCallback((id) => setModal({ tipo: 'documentos', id }), [])
  const abrirMensagens = useCallback((id) => {
    setModal(null)
    setCasoChatAtivo(String(id))
    setMenuAtivo('chats')
  }, [])

  function selecionarMenu(id, atendimentoId = null) {
    if (id === 'chats' && atendimentoId) setCasoChatAtivo(String(atendimentoId))
    setMenuAtivo(id)
    setModal(null)
    if (id !== 'chats') setCasoChatAtivo(null)
  }
  function handleLogout() { logout(); navigate('/') }

  async function marcarEmAnalise(id) {
    setAcaoEmAndamento(id); setErro('')
    try {
      await solicitacoesService.marcarEmAnalise(id)
      try { await sincronizarSolicitacoes() } catch { setErro('Análise iniciada no servidor. Recarregue a página para atualizar o painel.') }
    }
    catch (e) { setErro(e.response?.data?.erro || 'Não foi possível iniciar a análise.') }
    finally { setAcaoEmAndamento(null) }
  }

  async function alterarStatus(id, acao) {
    if (acao === 'recusada' && !window.confirm('Recusar esta solicitação?')) return
    setAcaoEmAndamento(id)
    setErro('')
    try {
      // Mantemos os dois serviços reais do código original.
      await (acao === 'aceita'
        ? solicitacoesService.aceitar(id)
        : solicitacoesService.recusar(id))
      try { await sincronizarSolicitacoes() } catch { setErro('Operação concluída no servidor. Atualize a página para atualizar a lista.') }
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível atualizar a solicitação.')
    } finally { setAcaoEmAndamento(null) }
  }

  function abrirPreview(_solicitacaoId, arquivo) {
    if (!arquivo?.id) return
    setArquivoPreview(arquivo)
    setModal({ tipo: 'preview', id: _solicitacaoId })
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <TopbarAdvogado onMenu={selecionarMenu} onLogout={handleLogout} />
      <div className="flex flex-1 flex-col lg:flex-row" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <Sidebar usuario={usuario} menuAtivo={menuAtivo} pendentes={pendentes.length} onMenu={selecionarMenu} onLogout={handleLogout} />
        <main className="min-w-0 flex-1 overflow-auto p-5 sm:p-7 lg:p-9">
          <div className="mx-auto max-w-[1360px]">
            {erro && <div role="alert" className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{erro}<button type="button" onClick={() => setErro('')} aria-label="Fechar aviso"><XCircle size={17} /></button></div>}
            {menuAtivo === 'geral' && <VisaoGeral secao={secao} solicitacoes={solicitacoes} casos={casosAceitos} loading={loading} edicoes={docsPorCaso} onMenu={selecionarMenu} onAbrirCaso={abrirCaso} />}
            {menuAtivo === 'solicitacoes' && <Solicitacoes secao={secao} solicitacoes={solicitacoes} loading={loading} onMarcarAnalise={marcarEmAnalise} onAcao={alterarStatus} acaoEmAndamento={acaoEmAndamento} onAbrirCaso={abrirCaso} />}
            {menuAtivo === 'casos' && <MeusCasos secao={secao} casos={casosAceitos} onAbrirCaso={abrirCaso} onDocumentos={abrirDocumentos} onMensagens={abrirMensagens} onMenu={selecionarMenu} />}
            {menuAtivo === 'documentos' && <Documentos secao={secao} casos={casosAceitos} edicoes={docsPorCaso} onAbrirDocumentos={abrirDocumentos} onAtualizar={() => atualizarDocs(casosAceitos)} />}
            {menuAtivo === 'chats' && <Mensagens secao={secao} casos={casosAceitos} casoChatAtivo={casoChatAtivo} onAbrirCaso={abrirCaso} />}
            {menuAtivo === 'perfil' && <MeuPerfil secao={secao} />}
          </div>
        </main>
      </div>
      {modal?.tipo === 'caso' && casoModal && <CasoModal key={`${casoModal.id}-${modal.secao}`} caso={casoModal} edicoes={docsPorCaso} eventos={eventosPorCaso[String(casoModal.id)] || []} secaoInicial={modal.secao} onClose={fecharModal} onDocumentos={abrirDocumentos} onMensagens={abrirMensagens} />}
      {modal?.tipo === 'documentos' && casoModal && <DocumentosCasoModal caso={casoModal} edicoes={docsPorCaso} onClose={fecharModal} onVoltarCaso={abrirCaso} onAtualizar={() => atualizarDocs(casosAceitos)} onVisualizar={(arquivo) => abrirPreview(casoModal.id, arquivo)} />}
      {modal?.tipo === 'preview' && casoModal && <PreviewDocumentoModal documento={arquivoPreview} onClose={fecharModal} onVoltar={() => abrirDocumentos(casoModal.id)} />}
    </div>
  )
}
