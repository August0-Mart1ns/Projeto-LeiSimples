import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Scale, Star, UserRound } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { authService, avaliacoesService } from '@/services/api'
import Cabecalho from './Cabecalho'

const areas = [
  { value: 'bancario', label: 'Bancário' },
  { value: 'consumidor', label: 'Consumidor' },
  { value: 'trabalhista', label: 'Trabalhista' },
  { value: 'familia', label: 'Família' },
  { value: 'inquilino', label: 'Inquilino' },
  { value: 'idoso', label: 'Idoso' },
]

const formInicial = { nome: '', telefone: '', cidade: '', bio: '', uf: '', areas_atuacao: [] }

export default function MeuPerfil({ secao }) {
  const { usuario, login, token } = useAuth()
  const [form, setForm] = useState(formInicial)
  const [avaliacoes, setAvaliacoes] = useState([])
  const [erroAvaliacoes, setErroAvaliacoes] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!usuario) return
    setForm({
      nome: usuario.nome || '',
      telefone: usuario.telefone || '',
      cidade: usuario.cidade || '',
      bio: usuario.advogado?.bio || '',
      uf: usuario.advogado?.uf || usuario.advogado?.estado_oab || '',
      areas_atuacao: Array.isArray(usuario.advogado?.areas_atuacao)
        ? usuario.advogado.areas_atuacao : [],
    })
  }, [usuario])

  useEffect(() => {
    if (usuario?.tipo !== 'advogado' || !usuario?.id) return undefined
    let ativo = true
    avaliacoesService.porAdvogado(usuario.id).then(({ data }) => { if (ativo) setAvaliacoes(data.avaliacoes || []) })
      .catch((e) => { if (ativo) setErroAvaliacoes(e.response?.data?.erro || 'Não foi possível carregar avaliações.') })
    return () => { ativo = false }
  }, [usuario?.id, usuario?.tipo])
  const media = useMemo(() => avaliacoes.length ? (avaliacoes.reduce((soma, item) => soma + Number(item.nota), 0) / avaliacoes.length).toFixed(1).replace('.', ',') : '—', [avaliacoes])

  function atualizar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }

  function toggleArea(area) {
    setForm((atual) => ({
      ...atual,
      areas_atuacao: atual.areas_atuacao.includes(area)
        ? atual.areas_atuacao.filter((item) => item !== area)
        : [...atual.areas_atuacao, area],
    }))
  }

  async function salvarPerfil(event) {
    event.preventDefault()
    if (salvando) return
    setMensagem('')
    setErro('')
    setSalvando(true)
    try {
      const payload = {
        nome: form.nome.trim(),
        telefone: form.telefone.trim() || null,
        cidade: form.cidade.trim() || null,
        bio: form.bio.trim() || null,
        uf: form.uf.trim().toUpperCase() || null,
        areas_atuacao: form.areas_atuacao,
      }
      const { data } = await authService.atualizarPerfil(payload)
      if (!data?.usuario) throw new Error('Resposta sem usuário atualizado.')
      login(data.usuario, token)
      setMensagem('Perfil atualizado com sucesso.')
    } catch (err) {
      setErro(err.response?.data?.erro || err.message || 'Não foi possível atualizar o perfil.')
    } finally {
      setSalvando(false)
    }
  }

  // Esta seção é exclusiva do painel do advogado.
  if (usuario?.tipo !== 'advogado') {
    return <p className="rounded-2xl border border-cream-darker bg-white p-6 text-gray-500">Área exclusiva para advogados.</p>
  }

  return (
    <>
      <Cabecalho secao={secao} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
        <section className="rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-pale text-teal"><UserRound size={21} /></span>
            <div>
              <h2 className="text-lg font-semibold text-navy">Dados profissionais</h2>
              <p className="text-sm text-gray-400">Informações exibidas no seu perfil de advogado.</p>
            </div>
          </div>

          <form onSubmit={salvarPerfil}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy">Nome</span>
                <input className="input w-full" value={form.nome} onChange={(e) => atualizar('nome', e.target.value)} required />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy">Telefone</span>
                <input className="input w-full" type="tel" value={form.telefone} onChange={(e) => atualizar('telefone', e.target.value)} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy">Cidade</span>
                <input className="input w-full" value={form.cidade} onChange={(e) => atualizar('cidade', e.target.value)} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy">UF</span>
                <input className="input w-full" value={form.uf} maxLength={2} onChange={(e) => atualizar('uf', e.target.value.toUpperCase())} />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy">Bio profissional</span>
                <textarea className="input min-h-[120px] w-full" value={form.bio} onChange={(e) => atualizar('bio', e.target.value)} />
              </label>
            </div>

            <p className="mt-6 mb-3 text-xs font-semibold uppercase tracking-wider text-navy">Áreas de atuação</p>
            <div className="flex flex-wrap gap-2">
              {areas.map((area) => (
                <button key={area.value} type="button" aria-pressed={form.areas_atuacao.includes(area.value)}
                  onClick={() => toggleArea(area.value)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${form.areas_atuacao.includes(area.value) ? 'border-navy bg-navy text-white' : 'border-cream-darker bg-white text-gray-500 hover:border-teal'}`}>
                  {area.label}
                </button>
              ))}
            </div>
            {mensagem && <p role="status" className="mt-4 flex items-center gap-2 text-sm text-teal"><CheckCircle2 size={16} /> {mensagem}</p>}
            {erro && <p role="alert" className="mt-4 text-sm text-red-600">{erro}</p>}
            <button type="submit" disabled={salvando} className="btn-primary mt-6 disabled:opacity-60">
              {salvando ? 'Salvando...' : 'Salvar perfil'}
            </button>
          </form>
        </section>

        <aside className="self-start rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-teal-pale p-3 text-teal"><Scale size={20} /></span>
            <h2 className="font-semibold text-navy">Registro profissional</h2>
          </div>
          <p className="mt-5 text-sm text-gray-400">Inscrição OAB</p>
          <p className="mt-1 text-lg font-semibold text-navy">
            {usuario.advogado?.estado_oab && usuario.advogado?.numero_oab
              ? `OAB/${usuario.advogado.estado_oab} ${usuario.advogado.numero_oab}`
              : 'Não informada'}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-gray-400">
            A inscrição profissional é exibida somente para consulta. Alterações e validações devem seguir o processo de verificação da plataforma.
          </p>
        </aside>
      </div>

      <section className="mt-8" aria-labelledby="avaliacoes-titulo">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="avaliacoes-titulo" className="font-fraunces text-[28px] text-navy">Avaliações de clientes</h2>
            <p className="mt-1 text-sm text-gray-500">Feedback sobre a experiência de atendimento.</p>
          </div>
          <span className="text-xs text-gray-400">{avaliacoes.length} avaliação(ões)</span>
        </div>
        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
          <article className="flex flex-col items-center justify-center rounded-[24px] border border-cream-darker bg-navy p-7 text-center text-white shadow-sm">
            <div className="font-fraunces text-[52px] font-semibold">{media}</div>
            <div className="mt-2 flex gap-1 text-gold">
              {[1, 2, 3, 4, 5].map((e) => <Star key={e} size={18} fill="currentColor" />)}
            </div>
            <p className="mt-3 text-sm text-white/60">Média das avaliações recebidas</p>
          </article>
          <article className="rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
            <h3 className="text-[18px] font-semibold text-navy">Resumo das avaliações</h3>
            <p className="mt-4 text-sm text-gray-500">A média e as avaliações são carregadas do backend. Indicadores de clareza, organização e tempo de resposta ainda não possuem campos próprios na API.</p>
          </article>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {erroAvaliacoes && <p role="alert" className="text-sm text-red-600">{erroAvaliacoes}</p>}
          {avaliacoes.length === 0 && !erroAvaliacoes && <p className="text-sm text-gray-500">Nenhuma avaliação recebida.</p>}
          {avaliacoes.map((avaliacao) => (
            <article key={avaliacao.id} className="rounded-[24px] border border-cream-darker bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-pale font-semibold text-teal">{(avaliacao.autor || 'C').charAt(0)}</span>
                  <div><h3 className="text-sm font-semibold text-navy">{avaliacao.autor || 'Cidadão'}</h3><p className="mt-0.5 text-xs text-gray-400">{avaliacao.criado_em ? new Date(avaliacao.criado_em).toLocaleDateString('pt-BR') : ''}</p></div>
                </div>
                <div className="flex gap-0.5 text-gold" aria-label={`Nota ${avaliacao.nota} de 5`}>
                  {Array.from({ length: avaliacao.nota }, (_, i) => <Star key={i} size={14} fill="currentColor" />)}
                </div>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-gray-500">“{avaliacao.comentario || 'Sem comentário textual.'}”</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}