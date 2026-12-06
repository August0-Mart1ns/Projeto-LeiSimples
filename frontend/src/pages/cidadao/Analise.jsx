import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BrainCircuit, Info, ArrowRight } from 'lucide-react'
import { iaService } from '@/services/api'
import Topbar from '@/components/layout/Topbar'

const exemplosPorAssunto = {
  bancario: [
    'Meu banco cobrou um seguro que não autorizei e isso aparece na fatura.',
    'Encontrei uma tarifa na minha conta que não reconheço.',
  ],
  consumidor: [
    'Cancelei minha assinatura, mas a empresa continua cobrando mensalidade.',
    'Comprei um produto com defeito e a loja ainda não resolveu o problema.',
  ],
  trabalhista: [
    'Fui demitido e acho que não recebi corretamente minha rescisão.',
    'Meu salário está atrasado e ainda não consegui resolver com a empresa.',
  ],
  idoso: [
    'O INSS negou meu pedido de aposentadoria. Tenho a decisão e quero organizar o que preciso conferir.',
    'Pedi o BPC e recebi uma exigência do INSS. Tenho o comprovante do pedido.',
  ],
  familia: [
    'Preciso entender como funciona a guarda compartilhada do meu filho.',
    'A pensão alimentícia não está sendo paga conforme o combinado.',
  ],
  inquilino: [
    'O proprietário do apartamento não quer devolver a caução do aluguel.',
    'Meu locador quer encerrar o contrato antes da data combinada.',
  ],
}

export default function Analise() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [modo, setModo] = useState('conversa')
  const [assunto, setAssunto] = useState(state?.assunto || 'consumidor')
  const exemplos = exemplosPorAssunto[assunto] || exemplosPorAssunto.consumidor
  const [descricao, setDescricao] = useState(state?.descricao || '')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  async function handleAnalisar(event) {
    event.preventDefault()
    if (loading) return
    const texto = descricao.trim()
    if (texto.length < 20) {
      setErro('Descreva seu problema com pelo menos 20 caracteres.')
      return
    }
    if (texto.length > 4000) {
      setErro('A descrição deve ter no máximo 4.000 caracteres.')
      return
    }
    setErro('')
    if (modo === 'conversa') {
      navigate('/conversa-guiada', { state: { assunto, descricao: texto } })
      return
    }
    setLoading(true)
    try {
      const { data } = await iaService.analisar(texto, null, null, assunto)
      if (data.caso?.id) {
        localStorage.setItem('ls_ultimo_caso_id', data.caso.id)
      }
      navigate(data.caso?.id ? `/resultado?caso=${data.caso.id}` : '/resultado', { state: data })
    } catch (err) {
      setErro(err.response?.data?.erro || 'A triagem não pôde ser concluída. Tente novamente em instantes.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Topbar tipo="cidadao" />
      <main className="px-6 py-9 lg:px-[60px]">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal">
            <BrainCircuit size={16} /> Triagem inicial
          </div>
          <h1 className="mb-2 font-fraunces text-[30px] font-normal text-navy">Conte o que aconteceu</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-500">
            Vamos organizar seu relato e sugerir uma área profissional para procurar. Essa classificação é preliminar e não substitui a análise de um advogado.
          </p>
        </div>
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Forma de triagem">
          <button type="button" role="tab" aria-selected={modo === 'conversa'} onClick={() => setModo('conversa')} className={`rounded-full border px-5 py-2.5 text-sm font-medium ${modo === 'conversa' ? 'border-navy bg-navy text-white' : 'border-cream-darker bg-white text-gray-500'}`}>Conversa guiada</button>
          <button type="button" role="tab" aria-selected={modo === 'especialidade'} onClick={() => setModo('especialidade')} className={`rounded-full border px-5 py-2.5 text-sm font-medium ${modo === 'especialidade' ? 'border-navy bg-navy text-white' : 'border-cream-darker bg-white text-gray-500'}`}>Triagem por especialidade</button>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
          <form onSubmit={handleAnalisar} className="card">
            <label htmlFor="assunto" className="section-label">{modo === 'conversa' ? 'Sobre qual assunto vamos conversar?' : 'Escolha a especialidade para a triagem'}</label>
            <select id="assunto" value={assunto} onChange={(event) => setAssunto(event.target.value)} className="mb-6 w-full rounded-xl border border-cream-darker bg-white px-4 py-3 text-sm text-navy outline-none focus:border-teal">
                <option value="consumidor">Consumidor e cobranças</option><option value="bancario">Bancário</option><option value="trabalhista">Trabalhista</option><option value="idoso">INSS e BPC</option><option value="familia">Família</option><option value="inquilino">Aluguel e moradia</option>
            </select>
            <label htmlFor="relato" className="section-label">Descrição do problema</label>
            <textarea
              id="relato"
              className="h-48 w-full resize-y rounded-xl border border-cream-darker bg-cream px-4 py-3.5 font-sans text-sm leading-relaxed text-navy outline-none transition-colors focus:border-teal"
              placeholder={`Exemplo: ${exemplos[0]}`}
              value={descricao}
              maxLength={4000}
              disabled={loading}
              onChange={(e) => setDescricao(e.target.value)}
              aria-describedby="relato-ajuda"
            />
            <div className="mt-2 flex justify-between gap-3 text-xs text-gray-400" id="relato-ajuda">
              <span>Informe o que aconteceu, quando e com qual tipo de instituição. Evite dados pessoais desnecessários.</span>
              <span className="shrink-0">{descricao.length}/4000</span>
            </div>
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-teal-pale/60 p-4 text-sm text-gray-500"><Info size={18} className="mt-0.5 shrink-0 text-teal" /><span>{modo === 'conversa' ? 'Vamos organizar as informações com algumas perguntas antes de sugerir uma área profissional.' : 'A triagem por especialidade classifica seu relato e apresenta uma área profissional sugerida.'}</span></div>
            {erro && <p role="alert" className="mt-4 text-sm text-red-600">{erro}</p>}
            {loading && <p role="status" className="mt-4 text-sm text-teal">Organizando sua triagem e salvando o atendimento...</p>}
            <button disabled={loading} type="submit" className="btn-navy mt-6 flex w-full items-center justify-center gap-2 disabled:opacity-60">
              {loading ? 'Analisando relato...' : modo === 'conversa' ? 'Continuar conversa' : 'Fazer triagem inicial'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
          <aside className="card h-fit">
            <div className="section-label">Exemplos de descrição</div>
            {exemplos.map((exemplo) => (
              <button key={exemplo} type="button" disabled={loading} onClick={() => setDescricao(exemplo)} className="w-full border-b border-cream-dark py-3 text-left text-sm text-gray-500 transition-colors last:border-0 hover:text-teal disabled:opacity-50">
                {exemplo}
              </button>
            ))}
          </aside>
        </div>
      </main>
    </div>
  )
}
