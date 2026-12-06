import { LogOut } from 'lucide-react'
import Notificacoes from './Notificacoes'

// Substitui somente o Topbar do painel do advogado; o Topbar do cidadão permanece intacto.
export default function TopbarAdvogado({ onMenu, onLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 bg-navy px-5 text-white sm:px-8">
      <button type="button" onClick={() => onMenu('geral')}
        className="flex shrink-0 flex-col items-start text-left">
        <span className="font-fraunces text-[25px] font-semibold tracking-tight text-white sm:text-[29px]">Lei<span className="text-teal">Simples</span></span>
        <span className="text-[9px] leading-tight text-white/55 sm:text-[10px]">Tecnologia a favor dos seus direitos</span>
      </button>
      <nav aria-label="Menu superior do advogado" className="flex items-center gap-1 sm:gap-4">
        <button type="button" onClick={() => onMenu('geral')} className="rounded-lg px-2 py-2 text-xs text-white/75 hover:bg-white/10 hover:text-white sm:text-sm">Painel</button>
        <Notificacoes onNavigate={onMenu} />
        <button type="button" onClick={() => onMenu('perfil')} className="rounded-lg px-2 py-2 text-xs text-white/75 hover:bg-white/10 hover:text-white sm:text-sm">Perfil</button>
        <button type="button" onClick={onLogout} className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-white/75 hover:bg-white/10 hover:text-white sm:text-sm">
          <LogOut size={16} /><span className="hidden sm:inline">Sair</span>
        </button>
      </nav>
    </header>
  )
}
