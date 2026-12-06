import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, MessageCircle, Send } from 'lucide-react'
import { iaService } from '@/services/api'
import Topbar from '@/components/layout/Topbar'

const assuntos = {
  consumidor: { titulo: 'sua situação de consumo', perguntas: ['O que aconteceu depois que você percebeu o problema?', 'Quando isso começou e qual valor ou serviço está envolvido?', 'Você já entrou em contato com a empresa? O que ela respondeu?'] },
  bancario: { titulo: 'sua cobrança bancária', perguntas: ['Qual é o nome da cobrança e o valor que apareceu?', 'Quando você percebeu a cobrança pela primeira vez?', 'Você já procurou o banco? O que foi informado?'] },
  trabalhista: { titulo: 'sua situação de trabalho', perguntas: ['Qual era sua função e quando o problema começou?', 'O que ficou pendente: salário, rescisão, FGTS ou outro valor?', 'Você já conversou com a empresa ou recebeu algum documento?'] },
  idoso: { titulo: 'seu pedido ao INSS', perguntas: ['Qual benefício você pediu e quando fez o pedido?', 'O INSS informou um motivo para a exigência ou negativa?', 'Você tem a carta de decisão ou o protocolo do pedido?'] },
  familia: { titulo: 'sua questão familiar', perguntas: ['Quem está envolvido e o que você gostaria de resolver?', 'Existe algum acordo, decisão ou processo em andamento?', 'Há algum prazo ou situação urgente que devemos considerar?'] },
  inquilino: { titulo: 'sua questão de aluguel e moradia', perguntas: ['Você é inquilino ou proprietário e qual é o problema principal?', 'Existe contrato, caução ou comunicação por escrito?', 'Você já tentou conversar com a outra parte? O que aconteceu?'] },
}

const rotulos = { consumidor: 'Consumidor', bancario: 'Bancário', trabalhista: 'Trabalhista', idoso: 'INSS e BPC', familia: 'Família', inquilino: 'Aluguel e moradia' }

export default function ConversaGuiada() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const assunto = state?.assunto || 'consumidor'
  const descricao = state?.descricao || ''
  const roteiro = assuntos[assunto] || assuntos.consumidor
  const [respostas, setRespostas] = useState([])
  const [respostaAtual, setRespostaAtual] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  const etapaFinal = respostas.length >= roteiro.perguntas.length

  const resumo = useMemo(() => [
    `Assunto indicado: ${rotulos[assunto] || 'Consumidor'}`,
    `Relato inicial: ${descricao}`,
    ...respostas.map((resposta, index) => `${roteiro.perguntas[index]} ${resposta}`),
  ], [assunto, descricao, respostas, roteiro.perguntas])

  if (!descricao) {
    return <div className="min-h-screen bg-cream"><Topbar tipo="cidadao" /><main className="px-6 py-12 lg:px-[60px]"><section className="card"><h1 className="font-fraunces text-2xl text-navy">Conversa não iniciada</h1><p className="mt-2 text-sm text-gray-500">Conte primeiro o que aconteceu para começarmos a conversa guiada.</p><button type="button" onClick={() => navigate('/analisar')} className="btn-primary mt-5">Voltar à triagem</button></section></main></div>
  }

  async function concluir() {
    setErro('')
    setLoading(true)
    try {
      const descricaoCompleta = resumo.join('\n\n')
      const { data } = await iaService.analisar(descricaoCompleta, null, null, assunto)
      if (data.caso?.id) localStorage.setItem('ls_ultimo_caso_id', data.caso.id)
      navigate(data.caso?.id ? `/resultado?caso=${data.caso.id}` : '/resultado', { state: data })
    } catch (error) {
      setErro(error.response?.data?.erro || 'Não foi possível concluir sua triagem. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  function enviarResposta(event) {
    event.preventDefault()
    const texto = respostaAtual.trim()
    if (!texto) return
    setRespostas((atuais) => [...atuais, texto])
    setRespostaAtual('')
    setErro('')
  }

  return (
    <div className="min-h-screen bg-cream">
      <Topbar tipo="cidadao" />
      <main className="mx-auto max-w-[1240px] px-6 py-8 lg:px-10">
        <button type="button" onClick={() => navigate('/analisar', { state: { descricao, assunto } })} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-teal"><ArrowLeft size={16} /> Voltar à triagem</button>
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal"><MessageCircle size={16} /> Conversa guiada · {rotulos[assunto] || 'Consumidor'}</div>
          <h1 className="mb-2 flex items-center gap-3 font-fraunces text-[30px] font-normal text-navy"><MessageCircle size={25} className="text-teal" /> Vamos entender {roteiro.titulo}</h1>
          <p className="text-sm text-gray-500">Responda no seu ritmo. Ao concluir, a conversa será incluída no caso para ajudar a organizar seu atendimento. Não envie senhas, códigos ou números completos de documentos e contas.</p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="card">
            <div className="max-h-[430px] space-y-4 overflow-y-auto pr-2" aria-live="polite">
              <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-md bg-navy px-4 py-3 text-sm leading-relaxed text-white"><div className="mb-1 text-[11px] font-semibold text-white/55">Você</div>{descricao}</div>
              <div className="max-w-[94%] rounded-2xl rounded-bl-md bg-cream px-4 py-4 text-sm leading-relaxed text-gray-600"><div className="mb-2 text-[11px] font-semibold text-teal">LeiSimples</div><p>Vamos organizar o que aconteceu, uma pergunta por vez. Por enquanto, entendemos:</p><ul className="my-3 list-disc space-y-1 pl-5"><li>Assunto indicado: {rotulos[assunto] || 'Consumidor'}</li><li>Relato inicial: {descricao}</li></ul><p>Essas informações estão corretas? Se algo estiver diferente, explique na resposta abaixo.</p><p className="mt-3 font-semibold text-navy">{roteiro.perguntas[0]}</p></div>
              {respostas.map((resposta, i) => <div key={`${i}-${resposta}`} className="space-y-3"><div className="ml-auto max-w-[90%] rounded-2xl rounded-br-md bg-navy px-4 py-3 text-sm leading-relaxed text-white"><div className="mb-1 text-[11px] font-semibold text-white/55">Você</div>{resposta}</div><div className="max-w-[94%] rounded-2xl rounded-bl-md bg-cream px-4 py-3 text-sm leading-relaxed text-gray-600"><div className="mb-1 text-[11px] font-semibold text-teal">LeiSimples</div>{i + 1 < roteiro.perguntas.length ? `Obrigado por explicar. ${roteiro.perguntas[i + 1]}` : 'Obrigado. Já temos informações para organizar sua triagem.'}</div></div>)}
            </div>

            {!etapaFinal ? <form onSubmit={enviarResposta} className="mt-5 border-t border-cream-dark pt-5">
              <label htmlFor="resposta-guiada" className="mb-2 block text-sm font-semibold text-navy">{roteiro.perguntas[respostas.length]}</label>
              <textarea id="resposta-guiada" value={respostaAtual} onChange={(event) => setRespostaAtual(event.target.value)} maxLength={1000} rows={3} placeholder="Escreva sua resposta. Se não souber, pode dizer que não sabe." className="input w-full resize-y" />
              {erro && <p role="alert" className="mt-3 text-sm text-red-600">{erro}</p>}
              <button type="submit" disabled={!respostaAtual.trim()} className="btn-navy mt-4 inline-flex items-center gap-2 disabled:opacity-50">Responder <Send size={15} /></button>
            </form> : <div className="mt-5 border-t border-cream-dark pt-5">
              <p className="mb-4 text-sm text-gray-500">Você pode revisar o que contou antes de enviar para a triagem.</p>
              {erro && <p role="alert" className="mb-3 text-sm text-red-600">{erro}</p>}
              <button type="button" onClick={() => void concluir()} disabled={loading} className="btn-primary inline-flex items-center gap-2 disabled:opacity-50">{loading ? 'Organizando seu caso...' : 'Concluir e entender o problema'} {!loading && <ArrowRight size={16} />}</button>
            </div>}
          </section>

          <aside className="card h-fit">
            <h2 className="font-fraunces text-xl text-navy">O que já entendemos</h2>
            <p className="mt-2 text-sm text-gray-400">Suas respostas vão aparecer aqui.</p>
            <div className="my-4 space-y-3 border-t border-cream-dark pt-4">{resumo.map((item, i) => <div key={`${i}-${item}`} className="flex gap-2 text-xs leading-relaxed text-gray-500"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal" /><span>{item}</span></div>)}</div>
            <p className="border-t border-cream-dark pt-4 text-xs leading-relaxed text-gray-400">Atendimento inicial para organizar informações. A análise de documentos e a confirmação de direitos dependem de avaliação profissional.</p>
          </aside>
        </div>
      </main>
    </div>
  )
}
