import { Inbox, LayoutDashboard, MessagesSquare, ScrollText, Scale, User } from 'lucide-react'

// Avaliações ficam dentro de Meu Perfil, não no menu lateral.
export const menuItems = [
  { icon: LayoutDashboard, label: 'Visão geral', id: 'geral' },
  { icon: Inbox, label: 'Solicitações', id: 'solicitacoes' },
  { icon: Scale, label: 'Meus Casos', id: 'casos' },
  { icon: ScrollText, label: 'Documentos', id: 'documentos' },
  { icon: MessagesSquare, label: 'Mensagens', id: 'chats' },
  { icon: User, label: 'Meu perfil', id: 'perfil' },
]

export const titulosSecoes = {
  geral: {
    titulo: 'Visão geral',
    descricao: 'Acompanhe a movimentação dos atendimentos e os pontos que precisam da sua atenção.',
  },
  solicitacoes: {
    titulo: 'Solicitações',
    descricao: 'Analise novos pedidos de atendimento e decida quais combinam com sua atuação.',
  },
  casos: {
    titulo: 'Casos aceitos',
    descricao: 'Consulte os atendimentos que já estão sob sua responsabilidade.',
  },
  documentos: {
    titulo: 'Documentos',
    descricao: 'Acompanhe os arquivos recebidos e as pendências de cada caso.',
  },
  chats: {
    titulo: 'Mensagens',
    descricao: 'Converse com cidadãos de seus atendimentos confirmados.',
  },
  perfil: {
    titulo: 'Meu perfil',
    descricao: 'Gerencie seus dados profissionais e consulte as avaliações recebidas.',
  },
}