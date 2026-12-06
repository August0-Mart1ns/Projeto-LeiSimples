import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

export default function Modal({ titulo, subtitulo, onClose, children, largo = false }) {
  const headingId = useId()
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  useEffect(() => {
    const anterior = document.activeElement
    const scrollAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const aoPressionar = (event) => {
      if (event.key === 'Escape') { onClose(); return }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const elementos = dialogRef.current.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      const focaveis = [...elementos].filter((e) => e.getClientRects().length)
      if (!focaveis.length) { event.preventDefault(); return }
      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]
      if (event.shiftKey && document.activeElement === primeiro) { event.preventDefault(); ultimo.focus() }
      else if (!event.shiftKey && document.activeElement === ultimo) { event.preventDefault(); primeiro.focus() }
    }
    window.addEventListener('keydown', aoPressionar)
    return () => {
      document.body.style.overflow = scrollAnterior
      window.removeEventListener('keydown', aoPressionar)
      if (anterior?.isConnected) anterior.focus()
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/60 px-3 py-6 sm:px-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={headingId} className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl ${largo ? 'max-w-5xl' : 'max-w-3xl'}`}>
        <header className="flex items-start justify-between gap-4 border-b border-cream-darker px-5 py-4 sm:px-7">
          <div>
            <h2 id={headingId} className="font-fraunces text-[25px] text-navy">{titulo}</h2>
            {subtitulo && <p className="mt-1 text-sm text-gray-500">{subtitulo}</p>}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Fechar janela" className="rounded-xl p-2 text-gray-500 hover:bg-cream focus:outline-teal"><X size={20} /></button>
        </header>
        <div className="overflow-y-auto p-5 sm:p-7">{children}</div>
      </section>
    </div>
  )
}