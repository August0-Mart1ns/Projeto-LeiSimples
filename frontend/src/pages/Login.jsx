import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { authService } from '@/services/api'
import Topbar from '@/components/layout/Topbar'

const perfis = {
  cidadao: {
    label: 'cidadão',
    selo: 'Área do cidadão',
    chamada: 'Bem-vindo de volta',
    titulo: 'Seu próximo passo começa com mais clareza.',
    descricao: 'Acesse seus casos, acompanhe análises e encontre orientação em uma experiência simples e segura.',
    beneficios: [
      'Casos organizados em um só lugar',
      'Orientações em linguagem simples',
      'Acesso a profissionais verificados',
    ],
    cadastro: 'Cadastre-se grátis',
    emailPlaceholder: 'voce@email.com',
    botao: 'Entrar na minha conta',
  },
  advogado: {
    label: 'advogado',
    selo: 'Área do advogado',
    chamada: 'Acesso profissional',
    titulo: 'Sua rotina profissional com mais organização.',
    descricao: 'Gerencie solicitações, acompanhe oportunidades e mantenha seu perfil profissional atualizado.',
    beneficios: [
      'Solicitações com contexto inicial',
      'Painel profissional centralizado',
      'Perfil verificado na plataforma',
    ],
    cadastro: 'Criar perfil profissional',
    emailPlaceholder: 'voce@escritorio.com',
    botao: 'Entrar no painel profissional',
  },
}

export default function Login({ tipoInicial = 'cidadao' }) {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [tipo, setTipo] = useState(tipoInicial)
  const [form, setForm] = useState({ email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  const [mostrarSenha, setMostrarSenha] = useState(false)

  useEffect(() => {
    setTipo(tipoInicial)
    setForm({ email: '', senha: '' })
    setErro('')
    setMostrarSenha(false)
  }, [tipoInicial])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErro('')
    setLoading(true)

    try {
      const { data } = await authService.login(form.email, form.senha)

      if (tipo === 'advogado' && data.usuario.tipo !== 'advogado') {
        setErro('Esta conta não possui acesso ao painel de advogado.')
        return
      }

      if (tipo === 'cidadao' && data.usuario.tipo === 'advogado') {
        setErro('Esta é uma conta profissional. Use o acesso para advogados.')
        return
      }

      login(data.usuario, data.token)

      const destinos = {
        cidadao: '/painel',
        advogado: '/advogado/painel',
        admin: '/admin/painel',
      }

      navigate(destinos[data.usuario.tipo] || '/')
    } catch (err) {
      setErro(err.response?.data?.erro || 'Não foi possível entrar. Confira e-mail e senha.')
    } finally {
      setLoading(false)
    }
  }

  const perfil = perfis[tipo]
  const profissional = tipo === 'advogado'
  const rotaAlternativa = profissional ? '/login' : '/advogado/login'
  const textoAlternativo = profissional ? 'Entrar como cidadão' : 'Entrar como advogado'

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Topbar tipo="publico" />

      <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">
        <section className="relative flex min-h-[460px] flex-col justify-center overflow-hidden bg-navy px-7 py-14 sm:px-12 lg:min-h-0 lg:px-[8%] lg:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -right-24 -top-20 h-[430px] w-[430px] rounded-full bg-teal/20 blur-3xl" />
            <div className="absolute -bottom-40 -left-24 h-[360px] w-[360px] rounded-full bg-teal/15 blur-3xl" />
          </div>

          <div className="relative z-10 max-w-[620px]">
            <div className="mb-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 py-2 text-sm text-teal-light">
              <ShieldCheck size={16} />
              {perfil.selo}
            </div>

            <h1 className="mb-6 max-w-[610px] font-fraunces text-[42px] font-light leading-[1.08] text-white sm:text-[52px] lg:text-[58px]">
              {perfil.titulo}
            </h1>

            <p className="mb-10 max-w-[620px] text-[16px] leading-relaxed text-white/65 sm:text-[18px]">
              {perfil.descricao}
            </p>

            <div className="space-y-4">
              {perfil.beneficios.map((beneficio) => (
                <div key={beneficio} className="flex items-center gap-4 text-sm text-white/75 sm:text-base">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-light/15 text-teal-light">
                    <CheckCircle2 size={17} />
                  </span>
                  {beneficio}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-center bg-white px-7 py-14 sm:px-12 lg:px-[12%] lg:py-16">
          <div className="mx-auto w-full max-w-[575px]">
            <div className="mb-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-teal">
                {perfil.chamada}
              </p>
              <h2 className="font-fraunces text-[34px] font-normal text-navy sm:text-[40px]">
                Entrar como {perfil.label}
              </h2>
              <p className="mt-3 text-sm text-gray-400">
                {profissional ? 'Ainda não faz parte da rede? ' : 'Ainda não tem uma conta? '}
                <Link to="/cadastro" className="font-semibold text-teal hover:underline">
                  {perfil.cadastro}
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-navy">
                  {profissional ? 'E-mail profissional' : 'E-mail'}
                </span>
                <span className="flex items-center gap-3 rounded-2xl border border-cream-darker bg-cream/45 px-5 transition focus-within:border-teal focus-within:bg-white focus-within:ring-4 focus-within:ring-teal/10">
                  <Mail size={19} className="shrink-0 text-gray-400" />
                  <input
                    className="w-full bg-transparent py-4 text-sm text-navy outline-none placeholder:text-gray-300"
                    type="email"
                    placeholder={perfil.emailPlaceholder}
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    autoComplete="email"
                    required
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-navy">Senha</span>
                  <Link to="/esqueci-senha" className="text-xs font-semibold text-teal hover:underline">
                    Esqueci minha senha
                  </Link>
                </span>
                <span className="flex items-center gap-3 rounded-2xl border border-cream-darker bg-cream/45 px-5 transition focus-within:border-teal focus-within:bg-white focus-within:ring-4 focus-within:ring-teal/10">
                  <LockKeyhole size={19} className="shrink-0 text-gray-400" />
                  <input
                    className="w-full bg-transparent py-4 text-sm text-navy outline-none placeholder:text-gray-300"
                    type={mostrarSenha ? 'text' : 'password'}
                    placeholder="Digite sua senha"
                    value={form.senha}
                    onChange={(event) => setForm({ ...form, senha: event.target.value })}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((valor) => !valor)}
                    className="shrink-0 text-gray-400 transition hover:text-teal"
                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {mostrarSenha ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </span>
              </label>

              {erro && (
                <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-600">
                  {erro}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-teal-light px-6 py-4 text-sm font-semibold text-navy transition-all hover:-translate-y-0.5 hover:bg-[#39c6a7] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Entrando...' : perfil.botao}
                {!loading && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
              </button>

              <button
                type="button"
                onClick={() => navigate(rotaAlternativa)}
                className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-cream-darker bg-white px-6 py-4 text-sm font-semibold text-navy transition-all hover:-translate-y-0.5 hover:border-teal/40 hover:bg-teal-pale"
              >
                {textoAlternativo}
                <ArrowRight size={17} className="text-teal transition-transform group-hover:translate-x-1" />
              </button>
            </form>

            <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
              <ShieldCheck size={14} className="text-teal" />
              Seus dados são tratados com segurança.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
