const areas = {
  bancario: 'Bancário', consumidor: 'Consumidor', trabalhista: 'Trabalhista',
  inquilino: 'Inquilino', familia: 'Família', idoso: 'Idoso', contrato: 'Contrato',
}
const statusLabels = {
  pendente: 'Pendente', em_analise: 'Em análise', aceita: 'Aceita', recusada: 'Recusada', cancelada: 'Cancelada',
}

export function formatArea(area) {
  if (!area) return 'Área não informada'
  return areas[area] || String(area).charAt(0).toUpperCase() + String(area).slice(1)
}
export function formatStatus(status) { return statusLabels[status] || status || 'Não informado' }
export function getDescricao(item) { return item?.desc || item?.caso?.descricao || 'Descrição não informada.' }
export function getArea(item) {
  return formatArea(item?.analise?.area_direito || item?.area || item?.caso?.area_direito)
}
export function mergeSolicitacaoAtualizada(original, atualizada) {
  return Object.entries(atualizada || {}).reduce((obj, [key, val]) => {
    if (val !== undefined) obj[key] = val
    return obj
  }, { ...original })
}
export function matchesBusca(item, busca) {
  const termo = busca.trim().toLocaleLowerCase('pt-BR')
  if (!termo) return true
  return [item.cidadao, item.cidade, getArea(item), getDescricao(item), item.mensagem, item.id]
    .filter(Boolean).some((campo) => String(campo).toLocaleLowerCase('pt-BR').includes(termo))
}
export function statusClass(status) {
  if (status === 'aceita') return 'bg-teal-pale text-teal'
  if (status === 'pendente' || status === 'em_analise') return 'bg-gold-pale text-gold'
  return 'bg-cream-dark text-gray-500'
}
export function formatDate(value) {
  if (!value) return ''
  const dt = new Date(value)
  return Number.isNaN(dt.getTime()) ? String(value) : dt.toLocaleString('pt-BR')
}

export const nomeEstadoDoc = {
  solicitado: 'Solicitado', recebido: 'Recebido', enviado: 'Enviado',
  em_analise: 'Em análise', aprovado: 'Aprovado',
  reenvio_solicitado: 'Reenvio solicitado', reenviado: 'Reenviado',
}
