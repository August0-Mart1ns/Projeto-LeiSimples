import { useNavigate } from 'react-router-dom'
import { LogOut, MessagesSquare, User } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import NotificacoesCidadao from '@/pages/cidadao/NotificacoesCidadao'

export default function Topbar({ tipo = 'publico' }) {
  const navigate = useNavigate()
  const { usuario, logout } = useAuth()

  const goHome = () => {
    if (!usuario) return navigate('/')
    if (usuario.tipo === 'cidadao') return navigate('/painel')
    if (usuario.tipo === 'advogado') return navigate('/advogado/painel')
    return navigate('/admin/painel')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinkClass =
    'group flex flex-col gap-0.5 text-sm text-white/70 transition-all duration-300 hover:text-white'
  const underlineClass =
    'h-0.5 w-0 bg-teal-light transition-all duration-300 group-hover:w-full'

  return (
    <header className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-navy px-5 py-4 transition-all duration-500 sm:flex-nowrap lg:px-[60px]">
      <button type="button" onClick={goHome} className="group flex flex-col items-start text-left" aria-label="Ir para o início do LeiSimples">
        <span className="font-fraunces text-2xl font-semibold text-white">
          Lei<span className="text-teal-light">Simples</span>
        </span>
        <span className="text-[10px] leading-tight text-white/55">Tecnologia a favor dos seus direitos</span>
      </button>

      <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-3 sm:gap-4 lg:gap-8">
        {tipo === 'publico' && (
          <>
            <button type="button" onClick={() => navigate('/artigos')} className={`${navLinkClass} hidden md:flex`}>
              <span className="text-white">Orientações</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={() => navigate('/parceiros')} className={`${navLinkClass} hidden md:flex`}>
              <span className="text-white">Seja Parceiro</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={() => navigate('/login')} className="rounded-full bg-teal-light px-6 py-2.5 text-sm font-semibold text-navy transition-all duration-200 hover:bg-green-400 hover:shadow-md">
              Entrar
            </button>
          </>
        )}

        {tipo === 'cidadao' && (
          <>
            <button type="button" onClick={() => navigate('/painel')} className={navLinkClass}>
              <span>Meus casos</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={() => navigate('/advogados')} className={`${navLinkClass} hidden sm:flex`}>
              <span>Advogados</span><span className={underlineClass} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/painel?secao=mensagens')}
              className="group inline-flex items-center gap-2 text-sm text-white/75 transition hover:text-white"
              aria-label="Abrir mensagens"
            >
              <MessagesSquare size={18} /> <span className="hidden md:inline">Mensagens</span>
            </button>
            <NotificacoesCidadao
              appearance="topbar"
              onAbrirAtendimentos={() => navigate('/painel?aba=atendimentos')}
              onAbrirDocumentos={() => navigate('/painel?aba=documentos')}
              onAbrirMensagens={() => navigate('/painel?secao=mensagens')}
            />
            <button
              type="button"
              onClick={() => navigate('/perfil')}
              className="group flex items-center gap-2 text-sm text-white/80 transition-all duration-300 hover:text-white"
              aria-label={`Abrir meu perfil${usuario?.nome ? `: ${usuario.nome}` : ''}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal transition-all duration-300 group-hover:bg-teal-light">
                <User size={16} className="text-white transition-colors duration-300 group-hover:text-navy" />
              </span>
              <span className="relative hidden md:inline">
                {usuario?.nome?.split(' ')[0]}
                <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-teal-light transition-all duration-300 group-hover:w-full" />
              </span>
            </button>
          </>
        )}

        {tipo === 'advogado' && (
          <>
            <button type="button" onClick={() => navigate('/advogado/painel')} className={navLinkClass}>
              <span>Painel</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={() => navigate('/perfil')} className={navLinkClass}>
              <span>Perfil</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={handleLogout} className={`${navLinkClass} flex-row items-center gap-1.5`}>
              <span className="flex items-center gap-1.5"><LogOut size={14} /> Sair</span>
              <span className={underlineClass} />
            </button>
          </>
        )}

        {tipo === 'admin' && (
          <>
            <button type="button" onClick={() => navigate('/admin/painel')} className={navLinkClass}>
              <span>Admin</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={() => navigate('/perfil')} className={navLinkClass}>
              <span>Perfil</span><span className={underlineClass} />
            </button>
            <button type="button" onClick={handleLogout} className={`${navLinkClass} flex-row items-center gap-1.5`}>
              <span className="flex items-center gap-1.5"><LogOut size={14} /> Sair</span>
              <span className={underlineClass} />
            </button>
          </>
        )}
      </nav>
    </header>
  )
}
