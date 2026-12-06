import { LogOut } from 'lucide-react'
import { menuItems } from './config'

export default function Sidebar({ usuario, menuAtivo, pendentes, onMenu, onLogout }) {
  const iniciais = (usuario?.nome || 'LS').split(' ').map((s) => s.charAt(0)).slice(0, 2).join('')
  return (
    <aside className="w-full shrink-0 bg-navy p-4 lg:w-[240px]">
      <div className="hidden flex-col items-center border-b border-white/10 pb-6 pt-4 lg:flex">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal text-sm font-bold text-white">{iniciais}</div>
        <div className="text-center text-sm font-semibold leading-tight text-white">{usuario?.nome || 'Profissional'}</div>
        <div className="mt-1 text-center text-xs text-white/40">
          {usuario?.advogado?.estado_oab
            ? `OAB/${usuario.advogado.estado_oab} ${usuario.advogado.numero_oab}` : 'Advogado'}
        </div>
      </div>
      <nav aria-label="Navegação do advogado" className="flex gap-1 overflow-x-auto py-1 lg:mt-5 lg:block lg:overflow-visible">
        {menuItems.map((item) => (
          <button key={item.id} type="button" onClick={() => onMenu(item.id)}
            aria-current={menuAtivo === item.id ? 'page' : undefined}
            className={`mb-1 flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition lg:w-full ${menuAtivo === item.id ? 'bg-white/10 text-white' : 'text-white/55 hover:bg-white/10 hover:text-white'}`}>
            <item.icon size={16} /> <span className="flex-1 whitespace-nowrap">{item.label}</span>
            {item.id === 'solicitacoes' && pendentes > 0 && (
              <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{pendentes}</span>
            )}
          </button>
        ))}
      </nav>
      <button type="button" onClick={onLogout} className="mt-3 hidden w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-white/45 transition hover:bg-white/10 hover:text-white lg:flex">
        <LogOut size={16} /> Sair
      </button>
    </aside>
  )
}