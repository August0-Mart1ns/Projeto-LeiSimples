export default function Cabecalho({ secao, acao }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-teal">Painel profissional</p>
        <h1 className="font-fraunces text-[34px] font-normal leading-tight text-navy sm:text-[42px]">{secao.titulo}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">{secao.descricao}</p>
      </div>
      {acao}
    </div>
  )
}