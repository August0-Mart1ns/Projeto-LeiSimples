import Cabecalho from './Cabecalho'
import ChatAtendimentos from '@/components/atendimento/ChatAtendimentos'
export default function Mensagens({ secao, casoChatAtivo, onAbrirCaso }) { return <><Cabecalho secao={secao} /><ChatAtendimentos solicitacaoInicialId={casoChatAtivo} onAbrirCaso={onAbrirCaso} /></> }
