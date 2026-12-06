import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Search, ShieldCheck, X } from 'lucide-react'
import Topbar from '@/components/layout/Topbar'
import { artigosService } from '@/services/api'

export default function Artigos() {
  const [artigos, setArtigos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [artigoAberto, setArtigoAberto] = useState(null)
  const [busca, setBusca] = useState('')

  useEffect(() => {
    artigosService.listar()
      .then(({ data }) => setArtigos(data.artigos || []))
      .catch((err) => setErro(err.response?.data?.erro || 'Não foi possível carregar artigos.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!artigoAberto) return undefined

    const fecharComEsc = (event) => {
      if (event.key === 'Escape') setArtigoAberto(null)
    }

    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', fecharComEsc)

    return () => {
      document.body.style.overflow = overflowAnterior
      window.removeEventListener('keydown', fecharComEsc)
    }
  }, [artigoAberto])

  const termo = busca.trim().toLowerCase()
  const artigosFiltrados = termo
    ? artigos.filter((artigo) => [artigo.titulo, artigo.resumo, artigo.conteudo, artigo.area]
      .filter(Boolean)
      .some((campo) => campo.toLowerCase().includes(termo)))
    : artigos

  return (
    <div className="min-h-screen bg-navy">
      <Topbar tipo="publico" />

      <main>
        <section className="relative overflow-hidden border-t border-white/10 bg-cream px-6 pb-12 pt-12 lg:px-[60px] lg:pb-16 lg:pt-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full bg-teal/20 blur-3xl" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-light/35 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-[1180px]">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1fr_390px]">
              <div>
                <h1 className="mb-4 max-w-[720px] font-fraunces text-[42px] font-light leading-tight text-black md:text-[56px]">
                  Orientações
                </h1>
                <p className="max-w-[650px] text-[17px] leading-relaxed text-gray-400">
                  Conteúdos simples para entender direitos, reconhecer caminhos possíveis e organizar os próximos passos.
                </p>
              </div>

              <label className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-4 shadow-xl backdrop-blur-sm focus-within:border-teal-light/60">
                <Search size={19} className="shrink-0 text-teal-light" />
                <span className="sr-only">Buscar orientação</span>
                <input
                  type="search"
                  value={busca}
                  onChange={(event) => setBusca(event.target.value)}
                  placeholder="Buscar por assunto..."
                  className="w-full bg-transparent text-sm text-black outline-none placeholder:text-white/35"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="relative min-h-[420px] overflow-hidden bg-white px-6 py-12 lg:px-[60px] lg:py-16">
          <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-teal/10 blur-3xl" />
          <div className="relative z-10 mx-auto max-w-[1180px]">
            <div className="mb-7 flex items-end justify-between gap-5">
              <div>
                <h2 className="font-fraunces text-[28px] font-normal text-black sm:text-[34px]">Encontre o assunto que precisa</h2>
              </div>
              {!loading && !erro && artigos.length > 0 && (
                <span className="hidden rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white/50 sm:inline-flex">
                  {artigosFiltrados.length} {artigosFiltrados.length === 1 ? 'orientação' : 'orientações'}
                </span>
              )}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 text-sm text-white/55">Carregando orientações...</div>
            ) : erro ? (
              <div className="rounded-2xl border border-red-300/20 bg-red-400/10 p-6 text-sm text-red-100">{erro}</div>
            ) : artigos.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 text-sm text-white/55">Nenhum artigo publicado ainda.</div>
            ) : artigosFiltrados.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-8 text-center">
                <p className="font-semibold text-black">Nenhum conteúdo encontrado</p>
                <p className="mt-1 text-sm text-white/50">Tente buscar com outra palavra ou assunto.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {artigosFiltrados.map((artigo) => (
                  <article key={artigo.id} className="group flex min-h-[260px] flex-col rounded-[24px] border border-white/10 bg-white/[0.07] p-6 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-1 hover:border-teal-light/40 hover:bg-white/[0.09]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-teal-light/15 px-3 py-1 text-xs font-semibold text-teal-light">{artigo.area || 'guia'}</span>
                      <BookOpen size={18} className="text-white/30 transition-colors group-hover:text-teal-light" />
                    </div>
                    <h3 className="mt-5 font-fraunces text-[23px] leading-tight text-black">{artigo.titulo}</h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/50">{artigo.resumo || artigo.conteudo}</p>
                    <button
                      type="button"
                      onClick={() => setArtigoAberto(artigo)}
                      className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-teal-light"
                    >
                      Ler orientação <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {artigoAberto && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#06101f]/80 p-4 backdrop-blur-sm sm:p-8"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setArtigoAberto(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-artigo"
            className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-[26px] border border-cream-darker bg-white p-6 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() => setArtigoAberto(null)}
              className="absolute right-4 top-4 rounded-full border border-cream-darker bg-cream p-2 text-gray-400 transition-colors hover:bg-cream-dark hover:text-navy focus:outline-none focus:ring-2 focus:ring-teal"
              aria-label="Fechar artigo"
              autoFocus
            >
              <X size={21} />
            </button>

            <span className="badge-teal">{artigoAberto.area || 'guia'}</span>
            <h2 id="titulo-artigo" className="mb-3 mt-5 pr-10 font-fraunces text-[28px] leading-tight text-navy sm:text-[36px]">
              {artigoAberto.titulo}
            </h2>
            {artigoAberto.resumo && (
              <p className="border-b border-cream-darker pb-6 text-base leading-relaxed text-gray-500">
                {artigoAberto.resumo}
              </p>
            )}
            <div className="mt-6 whitespace-pre-wrap text-[15px] leading-7 text-gray-600">
              {artigoAberto.conteudo}
            </div>
            <div className="mt-8 flex gap-3 rounded-2xl bg-teal-pale p-4 text-sm leading-relaxed text-teal">
              <ShieldCheck size={19} className="mt-0.5 shrink-0" />
              Este conteúdo é uma orientação inicial e não substitui a análise de um profissional.
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
