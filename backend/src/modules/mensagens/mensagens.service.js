const {query,transaction}=require('../../config/db')
const ApiError=require('../../utils/ApiError')
const notificacoes=require('../notificacoes/notificacoes.service')

async function assertAccepted(solicitacaoId,user,client={query}) {
  const {rows}=await client.query(
    `SELECT s.id,s.caso_id,s.cidadao_id,s.advogado_id,s.status,c.status AS caso_status,c.descricao_problema,
            cid.nome AS cidadao_nome,adv.nome AS advogado_nome
       FROM solicitacoes_atendimento s
       JOIN casos c ON c.id=s.caso_id
       JOIN usuarios cid ON cid.id=s.cidadao_id
       JOIN usuarios adv ON adv.id=s.advogado_id
      WHERE s.id=$1 AND s.status='aceita'`,[solicitacaoId])
  const row=rows[0]
  if (!row) throw new ApiError(404,'Atendimento ativo não encontrado.')
  if (row.cidadao_id!==user.id && row.advogado_id!==user.id) throw new ApiError(403,'Você não participa deste atendimento.')
  return row
}
function mapMessage(row) {return {id:row.id,solicitacao_id:row.solicitacao_id,remetente_id:row.remetente_id,tipo:row.tipo,conteudo:row.conteudo,criado_em:row.criado_em,lido_em:row.lido_em,autor:row.remetente_id===null?'sistema':undefined}}
async function list(solicitacaoId,user) {
  await assertAccepted(solicitacaoId,user)
  const {rows}=await query('SELECT * FROM mensagens_atendimento WHERE solicitacao_id=$1 ORDER BY criado_em ASC,id ASC LIMIT 500',[solicitacaoId])
  return rows.map(mapMessage)
}
async function send(solicitacaoId,user,conteudo) {
  return transaction(async(client)=>{
    const solicitacao=await assertAccepted(solicitacaoId,user,client)
    if(['encerrado','resolvido'].includes(solicitacao.caso_status)) throw new ApiError(409,'Atendimento concluído: conversa disponível apenas para leitura.')
    const {rows}=await client.query(
      `INSERT INTO mensagens_atendimento(solicitacao_id,remetente_id,tipo,conteudo) VALUES ($1,$2,'manual',$3) RETURNING *`,
      [solicitacaoId,user.id,conteudo])
    const destinatarioId=user.id===solicitacao.cidadao_id?solicitacao.advogado_id:solicitacao.cidadao_id
    await notificacoes.create(client,{usuarioId:destinatarioId,solicitacaoId,tipo:'nova_mensagem',titulo:'Nova mensagem no atendimento',descricao:'Você recebeu uma mensagem.',referencia:`/painel?secao=mensagens&caso=${solicitacaoId}`,chaveEvento:`mensagem:${rows[0].id}`})
    return mapMessage(rows[0])
  })
}
async function markRead(id,user) {
  const message=await query('SELECT * FROM mensagens_atendimento WHERE id=$1',[id])
  if(!message.rows[0]) throw new ApiError(404,'Mensagem não encontrada.')
  const row=message.rows[0]
  const sol=await assertAccepted(row.solicitacao_id,user)
  if(row.remetente_id===user.id) throw new ApiError(403,'Não é possível marcar como lida sua própria mensagem.')
  const {rows}=await query(`UPDATE mensagens_atendimento SET lido_em=COALESCE(lido_em,NOW()) WHERE id=$1 AND solicitacao_id=$2 RETURNING *`,[id,sol.id])
  return mapMessage(rows[0])
}
async function conversations(user) {
  const {rows}=await query(
    `SELECT s.id AS solicitacao_id,s.caso_id,c.descricao_problema AS assunto,
            CASE WHEN $1= s.cidadao_id THEN adv.nome ELSE cid.nome END AS participante,
            lm.conteudo AS ultima_mensagem,lm.criado_em AS ultima_mensagem_em,
            (SELECT COUNT(*)::int FROM mensagens_atendimento m WHERE m.solicitacao_id=s.id AND m.lido_em IS NULL AND m.remetente_id IS DISTINCT FROM $1) AS nao_lidas
       FROM solicitacoes_atendimento s
       JOIN casos c ON c.id=s.caso_id
       JOIN usuarios cid ON cid.id=s.cidadao_id
       JOIN usuarios adv ON adv.id=s.advogado_id
       LEFT JOIN LATERAL (SELECT conteudo, criado_em FROM mensagens_atendimento WHERE solicitacao_id=s.id ORDER BY criado_em DESC,id DESC LIMIT 1) lm ON TRUE
      WHERE s.status='aceita' AND (s.cidadao_id=$1 OR s.advogado_id=$1)
      ORDER BY COALESCE(lm.criado_em,s.atualizado_em) DESC`, [user.id])
  return rows
}
async function createWelcome(client,solicitacao) {
  const texto='Olá! Seu atendimento foi confirmado. Vou analisar as informações e, se precisar de outros documentos, entrarei em contato por aqui. Esta é uma mensagem automática de boas-vindas.'
  return client.query(
    `INSERT INTO mensagens_atendimento (solicitacao_id,remetente_id,tipo,conteudo,chave_automacao)
     VALUES ($1,$2,'automatica',$3,$4) ON CONFLICT (chave_automacao) DO NOTHING RETURNING id`,
    [solicitacao.id,solicitacao.advogado_id,texto,`boas_vindas:${solicitacao.id}`])
}
module.exports={assertAccepted,list,send,markRead,conversations,createWelcome}
