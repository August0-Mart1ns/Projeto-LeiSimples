const {query,transaction}=require('../../config/db')
const ApiError=require('../../utils/ApiError')
const notificacoes=require('../notificacoes/notificacoes.service')
const mensagens=require('../mensagens/mensagens.service')
const {allowedDocumentTypes,MAX_DOCUMENT_SIZE_BYTES}=require('../casos/casos.schemas')

function decodeFile(base64,tipo) {
  if (!allowedDocumentTypes.includes(tipo)) throw new ApiError(400,'Formato não suportado.')
  const dataUrl=base64.match(/^data:([^;]+);base64,(.+)$/s)
  if(dataUrl && dataUrl[1]!==tipo) throw new ApiError(400,'Tipo MIME não corresponde ao arquivo.')
  const texto=(dataUrl?dataUrl[2]:base64).replace(/\s/g,'')
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(texto)||texto.length%4===1) throw new ApiError(400,'Base64 inválido.')
  const bytes=Buffer.from(texto,'base64')
  if(bytes.length<1||bytes.length>MAX_DOCUMENT_SIZE_BYTES) throw new ApiError(400,'Arquivo vazio ou maior que 5 MB.')
  const prefix=bytes.subarray(0,8).toString('hex')
  const starts=(s)=>prefix.startsWith(s)
  const zip=starts('504b0304')
  const valid=tipo==='application/pdf'?starts('255044462d'):
    tipo==='image/jpeg'?starts('ffd8ff'):
    tipo==='image/png'?starts('89504e470d0a1a0a'):
    tipo==='image/webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':
    tipo==='application/msword'?starts('d0cf11e0a1b11ae1'):
    tipo==='application/vnd.openxmlformats-officedocument.wordprocessingml.document'?zip:
    tipo==='text/plain'?!bytes.includes(0):false
  if(!valid) throw new ApiError(400,'Conteúdo do arquivo não corresponde ao tipo informado.')
  return {base64:texto,size:bytes.length}
}
function mapPedido(r) {return {id:r.id,solicitacao_id:r.solicitacao_id,nome:r.nome,observacao:r.observacao,status:r.status,criado_em:r.criado_em,atualizado_em:r.atualizado_em,arquivo:r.arquivo_id?{id:r.arquivo_id,nome:r.arquivo_nome,tipo_mime:r.arquivo_mime,tamanho_bytes:r.arquivo_tamanho,criado_em:r.arquivo_data}:null}}
async function list(solicitacaoId,user) {
  const sol=await mensagens.assertAccepted(solicitacaoId,user)
  const pedidos=await query(`SELECT p.*, a.id AS arquivo_id,a.nome_original AS arquivo_nome,a.tipo_mime AS arquivo_mime,a.tamanho_bytes AS arquivo_tamanho,a.criado_em AS arquivo_data
    FROM documentos_solicitados p LEFT JOIN LATERAL
    (SELECT * FROM documentos_casos WHERE pedido_id=p.id ORDER BY criado_em DESC,id DESC LIMIT 1) a ON TRUE
    WHERE p.solicitacao_id=$1 ORDER BY p.criado_em DESC`,[solicitacaoId])
  const arquivos=await query(`SELECT d.id,d.caso_id,d.nome_original AS nome,d.tipo_mime,d.tamanho_bytes,d.observacao,d.criado_em
    FROM documentos_casos d WHERE d.caso_id=$1 AND d.pedido_id IS NULL ORDER BY d.criado_em DESC`,[sol.caso_id])
  return {documentos:pedidos.rows.map(mapPedido),arquivos_avulsos:arquivos.rows}
}
async function solicitar(solicitacaoId,user,payload) {
  if(user.tipo!=='advogado') throw new ApiError(403,'Somente o advogado pode solicitar documentos.')
  return transaction(async(client)=>{
    const sol=await mensagens.assertAccepted(solicitacaoId,user,client)
    const {rows}=await client.query(`INSERT INTO documentos_solicitados (solicitacao_id,nome,observacao,criado_por)
      VALUES($1,$2,$3,$4) RETURNING *`,[solicitacaoId,payload.nome,payload.observacao||null,user.id])
    await client.query(`INSERT INTO eventos_documentos (pedido_id,ator_id,tipo,descricao)
      VALUES ($1,$2,'solicitado','Documento solicitado pelo advogado.')`,[rows[0].id,user.id])
    await notificacoes.create(client,{usuarioId:sol.cidadao_id,solicitacaoId,tipo:'documento_solicitado',titulo:'Novo documento solicitado',descricao:payload.nome,referencia:`/painel?aba=documentos`,chaveEvento:`documento:solicitado:${rows[0].id}`})
    return rows[0]
  })
}
async function enviar(solicitacaoId,pedidoId,user,payload) {
  if(user.tipo!=='cidadao') throw new ApiError(403,'Somente o cidadão pode enviar documentos.')
  const file=decodeFile(payload.conteudo_base64,payload.tipo_mime)
  return transaction(async(client)=>{
    const sol=await mensagens.assertAccepted(solicitacaoId,user,client)
    const {rows:requests}=await client.query(`SELECT * FROM documentos_solicitados WHERE id=$1 AND solicitacao_id=$2 FOR UPDATE`,[pedidoId,solicitacaoId])
    const pedido=requests[0]
    if(!pedido) throw new ApiError(404,'Pedido de documento não encontrado.')
    if(!['solicitado','reenvio_solicitado'].includes(pedido.status)) throw new ApiError(409,'Este documento não está aguardando envio.')
    const {rows}=await client.query(`INSERT INTO documentos_casos
      (caso_id,cidadao_id,pedido_id,nome_original,tipo_mime,tamanho_bytes,conteudo_base64,observacao)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,nome_original,tipo_mime,tamanho_bytes,criado_em`,
      [sol.caso_id,user.id,pedidoId,payload.nome,payload.tipo_mime,file.size,file.base64,payload.observacao||null])
    await client.query(`UPDATE documentos_solicitados SET status='em_analise',atualizado_em=NOW() WHERE id=$1`,[pedidoId])
    await client.query(`INSERT INTO eventos_documentos(pedido_id,arquivo_id,ator_id,tipo,descricao)
      VALUES($1,$2,$3,'enviado','Cidadão enviou uma versão do documento.'),($1,$2,$3,'em_analise','Documento aguardando revisão.')`,[pedidoId,rows[0].id,user.id])
    await notificacoes.create(client,{usuarioId:sol.advogado_id,solicitacaoId,tipo:'documento_enviado',titulo:'Documento recebido para análise',descricao:pedido.nome,referencia:`/advogado/painel?secao=documentos`,chaveEvento:`documento:enviado:${rows[0].id}`})
    return rows[0]
  })
}
async function revisar(pedidoId,user,payload) {
  if(user.tipo!=='advogado') throw new ApiError(403,'Somente o advogado pode revisar documentos.')
  return transaction(async(client)=>{
    const {rows}=await client.query(`SELECT p.*,s.advogado_id,s.cidadao_id,s.status AS solicitacao_status
      FROM documentos_solicitados p JOIN solicitacoes_atendimento s ON s.id=p.solicitacao_id
      WHERE p.id=$1 FOR UPDATE OF p`,[pedidoId])
    const pedido=rows[0]
    if(!pedido) throw new ApiError(404,'Pedido não encontrado.')
    if(pedido.advogado_id!==user.id||pedido.solicitacao_status!=='aceita') throw new ApiError(403,'Sem acesso a este pedido.')
    if(pedido.status!=='em_analise') throw new ApiError(409,'Documento não está aguardando revisão.')
    const {rows:files}=await client.query(`SELECT id FROM documentos_casos WHERE pedido_id=$1 ORDER BY criado_em DESC,id DESC LIMIT 1`,[pedidoId])
    if(!files[0]) throw new ApiError(409,'Não há arquivo para revisar.')
    await client.query(`UPDATE documentos_solicitados SET status=$1,observacao=COALESCE($2,observacao),atualizado_em=NOW() WHERE id=$3`,[payload.status,payload.observacao||null,pedidoId])
    await client.query(`INSERT INTO eventos_documentos(pedido_id,arquivo_id,ator_id,tipo,descricao)
      VALUES($1,$2,$3,$4,$5)`,[pedidoId,files[0].id,user.id,payload.status,payload.observacao|| (payload.status==='aprovado'?'Documento aprovado.':'Novo envio solicitado.')])
    await notificacoes.create(client,{usuarioId:pedido.cidadao_id,solicitacaoId:pedido.solicitacao_id,tipo:payload.status==='aprovado'?'documento_aprovado':'documento_reenvio',titulo:payload.status==='aprovado'?'Documento aprovado':'Reenvio de documento solicitado',descricao:pedido.nome,referencia:'/painel?aba=documentos',chaveEvento:`documento:${payload.status}:${pedidoId}:${files[0].id}`})
    return {id:pedidoId,status:payload.status,observacao:payload.observacao||null}
  })
}
async function eventos(pedidoId,user) {
  const {rows}=await query(`SELECT p.solicitacao_id FROM documentos_solicitados p WHERE id=$1`,[pedidoId])
  if(!rows[0]) throw new ApiError(404,'Documento solicitado não encontrado.')
  await mensagens.assertAccepted(rows[0].solicitacao_id,user)
  const result=await query(`SELECT id,pedido_id,arquivo_id,ator_id,tipo,descricao,criado_em FROM eventos_documentos WHERE pedido_id=$1 ORDER BY criado_em ASC,id ASC`,[pedidoId])
  return result.rows
}
async function arquivo(fileId,user) {
  const {rows}=await query(`SELECT d.* FROM documentos_casos d
    JOIN casos c ON c.id=d.caso_id
    WHERE d.id=$1 AND (c.cidadao_id=$2 OR EXISTS
      (SELECT 1 FROM solicitacoes_atendimento s WHERE s.caso_id=d.caso_id AND s.status='aceita' AND s.advogado_id=$2))`,[fileId,user.id])
  if(!rows[0]) throw new ApiError(404,'Arquivo não encontrado ou acesso negado.')
  if(!rows[0].conteudo_base64) throw new ApiError(409,'Arquivo antigo não possui conteúdo disponível.')
  return {id:rows[0].id,nome:rows[0].nome_original,tipo_mime:rows[0].tipo_mime,tamanho_bytes:rows[0].tamanho_bytes,conteudo_base64:rows[0].conteudo_base64}
}
module.exports={decodeFile,list,solicitar,enviar,revisar,eventos,arquivo}
