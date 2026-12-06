import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Handshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import Topbar from '@/components/layout/Topbar'

const beneficios = [
  {
    icon: ClipboardCheck,
    titulo: 'Casos mais organizados',
    desc: 'Receba o contexto inicial, a área provável e os documentos que o cidadão já separou.',
  },
  {
    icon: Users,
    titulo: 'Contato com mais clareza',
    desc: 'Entenda a demanda antes do primeiro atendimento e conduza a conversa com objetividade.',
  },
  {
    icon: ShieldCheck,
    titulo: 'Presença profissional',
    desc: 'Apresente suas áreas de atuação em um ambiente que prioriza confiança e linguagem simples.',
  },
]

const etapas = [
  ['01', 'Crie seu perfil', 'Informe seus dados profissionais, OAB e áreas de atuação.'],
  ['02', 'Passe pela verificação', 'A plataforma analisa as informações antes de liberar o perfil.'],
  ['03', 'Receba solicitações', 'Acompanhe oportunidades compatíveis pelo painel profissional.'],
]

export default function Parceiros() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-cream">
      <Topbar tipo="publico" />

      <section className="relative overflow-hidden bg-navy px-6 pb-10 pt-12 lg:px-[60px] lg:pb-14 lg:pt-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute -right-20 -top-20 h-[420px] w-[420px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(26, 138, 114, 0.22) 0%, transparent 70%)',
            }}
          />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-light/60 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_430px]">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-teal-light">
              <Briefcase size={16} />
              Rede profissional LeiSimples
            </div>

            <h1 className="mb-6 max-w-[760px] font-fraunces text-[42px] font-light leading-[1.02] text-white md:text-[58px] lg:text-[68px]">
              Transforme dúvidas em atendimentos mais claros.
            </h1>

            <p className="mb-8 max-w-[610px] text-[18px] leading-relaxed text-white/65">
              Faça parte de uma rede que aproxima cidadãos de profissionais verificados e ajuda a organizar cada caso antes do primeiro contato.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => navigate('/cadastro')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-light px-8 py-4 text-[16px] font-semibold text-navy transition hover:-translate-y-0.5 hover:opacity-95"
              >
                Quero ser parceiro <ArrowRight size={18} />
              </button>
              <button
                onClick={() => navigate('/advogado/login')}
                className="rounded-xl border border-white/20 px-8 py-4 text-[16px] font-semibold text-white transition hover:bg-white/10"
              >
                Já sou parceiro
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] bg-teal p-5 shadow-2xl shadow-black/25 ring-1 ring-white/10">
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-teal-light/30 blur-2xl" />
            <div className="relative rounded-[22px] border border-white/15 bg-navy/20 p-5 backdrop-blur-sm">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/20">
                    <Scale size={22} />
                  </span>
                  <div>
                    <p className="text-xs text-white/60">Painel profissional</p>
                    <p className="font-semibold text-white">Novas oportunidades</p>
                  </div>
                </div>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                  Verificado
                </span>
              </div>

              <div className="space-y-3">
                {[
                  ['Direito do consumidor', 'Documentos iniciais organizados'],
                  ['Direito bancário', 'Resumo do caso disponível'],
                  ['Contratos', 'Solicitação aguardando análise'],
                ].map(([area, status]) => (
                  <div key={area} className="rounded-2xl border border-white/15 bg-white/10 p-4 shadow-sm backdrop-blur-sm">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal-light" />
                      <div>
                        <p className="text-sm font-semibold text-white">{area}</p>
                        <p className="mt-0.5 text-sm text-white/65">{status}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-navy/80 p-4 ring-1 ring-white/10">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-teal-light" />
                <p className="text-sm leading-relaxed text-white/70">
                  A tecnologia organiza a entrada. A orientação jurídica permanece com o profissional.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/10 bg-navy px-6 py-7 lg:px-[60px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[260px] w-[520px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(34, 181, 148, 0.16) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-[1180px] grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { icon: BadgeCheck, texto: 'Perfis profissionais verificados' },
            { icon: Handshake, texto: 'Conexões mais transparentes' },
            { icon: Sparkles, texto: 'Experiência simples e organizada' },
          ].map((item) => (
            <div
              key={item.texto}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 text-sm font-semibold text-white shadow-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-light/15 text-teal-light">
                <item.icon size={18} />
              </span>
              {item.texto}
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-white px-6 py-16 lg:px-[60px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute -left-24 top-16 h-[360px] w-[360px] rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(34, 181, 148, 0.10) 0%, transparent 70%)',
            }}
          />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cream-darker to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1180px]">
          <div className="mb-9 max-w-[650px]">
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal">Por que participar</div>
            <h2 className="mb-3 font-fraunces text-[34px] font-normal text-navy md:text-[42px]">
              Uma ponte melhor entre a dúvida e o atendimento
            </h2>
            <p className="leading-relaxed text-gray-500">
              A plataforma ajuda a tornar o primeiro contato mais claro, organizado e produtivo para todos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {beneficios.map((item) => (
              <article
                key={item.titulo}
                className="group rounded-[24px] border border-cream-darker bg-cream p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal/40 hover:bg-white hover:shadow-xl hover:shadow-navy/5"
              >
                <span className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-pale text-teal ring-1 ring-teal/10">
                  <item.icon size={23} />
                </span>
                <h3 className="mb-2 text-[18px] font-semibold text-navy">{item.titulo}</h3>
                <p className="text-sm leading-relaxed text-gray-500">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-cream px-6 py-16 lg:px-[60px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="absolute -right-28 top-0 h-[420px] w-[420px] rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(34, 181, 148, 0.09) 0%, transparent 70%)',
            }}
          />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cream-darker to-transparent" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-[1180px] grid-cols-1 gap-10 lg:grid-cols-[390px_1fr] lg:items-start">
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal">Como começar</div>
            <h2 className="mb-4 font-fraunces text-[34px] font-normal text-navy md:text-[42px]">
              Sua entrada na rede em três etapas
            </h2>
            <p className="mb-7 leading-relaxed text-gray-500">
              Um processo simples para preservar a confiança de quem procura atendimento.
            </p>
            <button
              onClick={() => navigate('/cadastro')}
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-navy-mid"
            >
              Criar perfil profissional <ArrowRight size={17} />
            </button>
          </div>

          <div className="space-y-4">
            {etapas.map(([numero, titulo, desc]) => (
              <div
                key={numero}
                className="flex gap-5 rounded-[22px] border border-cream-darker bg-white p-5 shadow-sm transition-all duration-200 hover:border-teal/35 hover:shadow-md sm:p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-pale text-sm font-bold text-teal ring-1 ring-teal/10">
                  {numero}
                </span>
                <div>
                  <h3 className="mb-1 text-[17px] font-semibold text-navy">{titulo}</h3>
                  <p className="text-sm leading-relaxed text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
