import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, FileText, MapPinned, CheckCircle2, HelpCircle } from 'lucide-react'
import { casosService, iaService } from '@/services/api'
import Topbar from '@/components/layout/Topbar'

function Items({ title, items = [], icon: Icon }) {
  if (!items.length) return null
  return (
    <div className="card mb-5">
      <h2 className="mb-4 text-base font-semibold text-navy">{title}</h2>
      <ul className="space-y-3">
        {items.map((text, i) => (
          <li key={`${i}-${text}`} className="flex items-start gap-3 text-sm leading-relaxed text-gray-600">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-pale text-teal"><Icon size={15} /></span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Resultado() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const casoId = params.get('caso') || state?.caso?.id
  const [analise, setAnalise] = useState(state?.analise || null)
  const [caso, setCaso] = useState(state?.caso || null)
  const [loading, setLoading] = useState(!state?.analise && Boolean(casoId))
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (casoId) localStorage.setItem('ls_ultimo_caso_id', casoId)
  }, [casoId])

  useEffect(() => {
    if (!casoId || (analise && caso)) return
    let active = true
    Promise.allSettled([
      !analise ? iaService.buscarAnalise(casoId) : Promise.resolve(null),
      !caso ? casosService.buscar(casoId) : Promise.resolve(null),
    ]).then(([analysisResult, caseResult]) => {
      if (!active) return
      if (analysisResult.status === 'fulfilled' && analysisResult.value) setAnalise(analysisResult.value.data.analise)
      if (caseResult.status === 'fulfilled' && caseResult.value) setCaso(caseResult.value.data.caso)
      if (analysisResult.status === 'rejected' || caseResult.status === 'rejected') {
        setErro('Não foi possível recuperar todos os dados da triagem.')
      }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [casoId, analise, caso])

  if (loading && !analise) {
    return <div className="min-h-screen bg-cream"><Topbar tipo="cidadao" /><main className="px-8 py-12 text-sm text-gray-500">Carregando sua triagem...</main></div>
  }
  if (!analise) {
    return (
      <div className="min-h-screen bg-cream"><Topbar tipo="cidadao" />
        <main className="px-8 py-12 lg:px-[60px]"><div className="card">
          <h1 className="font-fraunces text-[26px] text-navy">Triagem não encontrada</h1>
          {erro && <p role="alert" className="mt-2 text-sm text-red-600">{erro}</p>}
          <button onClick={() => navigate('/analisar')} className="btn-primary mt-5">Fazer triagem</button>
        </div></main>
      </div>
    )
  }

  const status = analise.status_triagem || (analise.area_direito ? 'classificada' : 'esclarecimento')
  const classificada = status === 'classificada' && Boolean(analise.area_direito)
  const indisponivel = status === 'indisponivel'
  const title = classificada ? 'Área sugerida para orientação' : 'Especialidade ainda não definida'

  return (
    <div className="min-h-screen bg-cream">
      <Topbar tipo="cidadao" />
      <section className="bg-navy px-6 py-9 lg:px-[60px]">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-teal-light">LeiSimples · triagem informativa</p>
        <h1 className="mb-1 font-fraunces text-[28px] font-normal text-white">{indisponivel ? 'Triagem indisponível' : classificada ? 'Triagem inicial concluída' : 'Precisamos de mais informações'}</h1>
        <p className="text-sm text-white/60">A sugestão de área profissional não é uma avaliação jurídica conclusiva.</p>
      </section>
      <main className="grid grid-cols-1 gap-6 px-6 py-8 lg:grid-cols-[1fr_340px] lg:px-[60px]">
        <div>
          <div className="card mb-5">
            <div className="mb-5 rounded-xl border border-teal/20 bg-teal-pale/60 p-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-teal">{title}</p>
              <div className="flex items-center gap-2 text-lg font-semibold text-navy">
                {classificada ? <MapPinned size={19} className="text-teal" /> : <AlertCircle size={19} className="text-gold" />}
                <span>{classificada ? (analise.area_descricao || analise.area_direito) : 'A confirmar com mais contexto'}</span>
              </div>
            </div>
            {caso?.descricao && <div className="mb-5"><h2 className="mb-2 text-sm font-semibold text-navy">Seu relato</h2><p className="rounded-lg bg-cream p-3 text-sm leading-relaxed text-gray-500">{caso.descricao}</p></div>}
          </div>
          <Items title="Pontos que merecem conferência" icon={CheckCircle2} items={analise.direitos || []} />
          <Items title="Informações que ajudariam" icon={HelpCircle} items={analise.perguntas_complementares || []} />
          <Items title="Documentos que podem ser úteis" icon={FileText} items={analise.documentos_necessarios || []} />
          <Items title="Próximos passos sugeridos" icon={CheckCircle2} items={analise.proximos_passos || []} />
        </div>
        <aside className="card h-fit">
          <h2 className="mb-2 font-fraunces text-xl text-navy">O que fazer agora?</h2>
          <p className="mb-4 text-sm leading-relaxed text-gray-500">{analise.mensagem_acolhimento || 'O atendimento profissional poderá confirmar a especialidade adequada.'}</p>
          <p className="mb-5 rounded-lg bg-cream p-3 text-xs leading-relaxed text-gray-500">Resultado preliminar de um classificador treinado com exemplos demonstrativos. Não indica probabilidade de êxito, irregularidade ou direito garantido.</p>
          {classificada && <button type="button" onClick={() => navigate('/advogados', { state: { casoId } })} className="btn-primary mb-3 w-full text-sm">Buscar profissionais</button>}
          <button type="button" onClick={() => navigate('/painel')} className="btn-navy mb-3 w-full text-sm">Ver meus casos</button>
          <button type="button" onClick={() => navigate('/analisar')} className="btn-outline w-full text-sm">Fazer nova triagem</button>
        </aside>
      </main>
    </div>
  )
}
