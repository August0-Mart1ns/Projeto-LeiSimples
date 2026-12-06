const { query } = require('../../config/db')
const ApiError = require('../../utils/ApiError')
const { transaction } = require('../../config/db')
const notificacoes = require('../notificacoes/notificacoes.service')
const { allowedDocumentTypes } = require('./casos.schemas')

const allowedDocumentTypesSet = new Set(allowedDocumentTypes)

function mapCaso(row) {
  return {
    id: row.id,
    cidadao_id: row.cidadao_id,
    titulo: row.titulo,
    descricao: row.descricao_problema,
    descricao_problema: row.descricao_problema,
    renda_aproximada: row.renda_aproximada,
    area_direito: row.area_direito,
    status: row.status,
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em
  }
}

function mapDocumento(row, includeContent = false) {
  const documento = {
    id: row.id,
    caso_id: row.caso_id,
    cidadao_id: row.cidadao_id,
    nome: row.nome_original,
    tipo_mime: row.tipo_mime,
    tamanho_bytes: row.tamanho_bytes,
    observacao: row.observacao,
    criado_em: row.criado_em
  }

  if (includeContent) documento.conteudo_base64 = row.conteudo_base64
  return documento
}

async function create(cidadaoId, payload) {
  const { rows } = await query(
    `INSERT INTO casos (cidadao_id, titulo, descricao_problema, renda_aproximada, area_direito)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      cidadaoId,
      payload.titulo || null,
      payload.descricao,
      payload.renda_aproximada || null,
      payload.area_direito || null
    ]
  )

  return mapCaso(rows[0])
}

async function listByCidadao(cidadaoId) {
  const { rows } = await query(
    `SELECT *
     FROM casos
     WHERE cidadao_id = $1
     ORDER BY criado_em DESC`,
    [cidadaoId]
  )

  return rows.map(mapCaso)
}

async function getOwned(casoId, cidadaoId) {
  const { rows } = await query(
    'SELECT * FROM casos WHERE id = $1 AND cidadao_id = $2',
    [casoId, cidadaoId]
  )

  if (!rows[0]) throw new ApiError(404, 'Caso não encontrado.')
  return mapCaso(rows[0])
}

async function updateStatus(casoId, cidadaoId, status) {
  if(!['resolvido','encerrado'].includes(status)) throw new ApiError(403,'Somente a conclusão ou encerramento podem ser solicitados pelo cidadão.')
  return transaction(async(client)=>{
    const {rows:casos}=await client.query(`SELECT * FROM casos WHERE id=$1 AND cidadao_id=$2 FOR UPDATE`,[casoId,cidadaoId])
    const caso=casos[0]
    if(!caso) throw new ApiError(404,'Caso não encontrado.')
    if(caso.status==='encerrado') return mapCaso(caso)
    if(status==='resolvido' && !['em_atendimento','resolvido'].includes(caso.status)) throw new ApiError(409,'Só atendimentos ativos podem ser resolvidos.')
    if(caso.status==='resolvido' && status==='resolvido') return mapCaso(caso)
    const {rows}=await client.query(`UPDATE casos SET status=$1,atualizado_em=NOW() WHERE id=$2 RETURNING *`,[status,casoId])
    if(status==='encerrado') {
      const cancelled=await client.query(`UPDATE solicitacoes_atendimento SET status='cancelada',atualizado_em=NOW()
        WHERE caso_id=$1 AND status IN ('pendente','em_analise') RETURNING id,advogado_id`,[casoId])
      for(const sol of cancelled.rows) {
        await client.query(`INSERT INTO eventos_solicitacoes(solicitacao_id,ator_id,tipo,descricao)
          VALUES($1,$2,'solicitacao_cancelada','Cidadão encerrou o caso.')`,[sol.id,cidadaoId])
        await notificacoes.create(client,{usuarioId:sol.advogado_id,solicitacaoId:sol.id,tipo:'solicitacao_cancelada',titulo:'Solicitação cancelada',descricao:'O cidadão encerrou o caso.',chaveEvento:`encerrada:${sol.id}`})
      }
    }
    const linked=await client.query(`SELECT id,advogado_id FROM solicitacoes_atendimento WHERE caso_id=$1 AND status='aceita'`,[casoId])
    for(const s of linked.rows) {
      await client.query(`INSERT INTO eventos_solicitacoes (solicitacao_id,ator_id,tipo,descricao,metadata)
        VALUES ($1,$2,'caso_status_alterado','Cidadão atualizou o status do caso.',$3)`,[s.id,cidadaoId,JSON.stringify({status})])
      await notificacoes.create(client,{usuarioId:s.advogado_id,solicitacaoId:s.id,tipo:'status_caso',titulo:'Atualização do atendimento',descricao:`Status do caso: ${status}`,referencia:'/advogado/painel?secao=casos',chaveEvento:`caso:${casoId}:${status}`})
    }
    return mapCaso(rows[0])
  })
}

async function close(casoId, cidadaoId) {
  return updateStatus(casoId, cidadaoId, 'encerrado')
}

async function listDocumentos(casoId, cidadaoId) {
  await getOwned(casoId, cidadaoId)

  const { rows } = await query(
    `SELECT *
     FROM documentos_casos
     WHERE caso_id = $1 AND cidadao_id = $2
     ORDER BY criado_em DESC`,
    [casoId, cidadaoId]
  )

  return rows.map((row) => mapDocumento(row))
}

async function createDocumento(casoId, cidadaoId, payload) {
  await getOwned(casoId, cidadaoId)

  if (!allowedDocumentTypesSet.has(payload.tipo_mime)) {
    throw new ApiError(400, 'Tipo de documento não suportado.')
  }

  const {decodeFile}=require('../documentos/documentos.service')
  const validated=decodeFile(payload.conteudo_base64,payload.tipo_mime)
  const arquivo={conteudo_base64:validated.base64,tamanho_bytes:validated.size}

  return transaction(async(client) => {
    const { rows } = await client.query(
      `INSERT INTO documentos_casos
         (caso_id, cidadao_id, nome_original, tipo_mime, tamanho_bytes, conteudo_base64, observacao)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [casoId,cidadaoId,payload.nome,payload.tipo_mime,arquivo.tamanho_bytes,arquivo.conteudo_base64,payload.observacao||null]
    )
    const accepted=await client.query(`SELECT id,advogado_id FROM solicitacoes_atendimento WHERE caso_id=$1 AND status='aceita'`,[casoId])
    for(const sol of accepted.rows) {
      await client.query(`INSERT INTO eventos_solicitacoes(solicitacao_id,ator_id,tipo,descricao,metadata)
        VALUES($1,$2,'documento_enviado','Cidadão anexou documento ao caso.',$3)`,[sol.id,cidadaoId,JSON.stringify({documento_id:rows[0].id})])
      await notificacoes.create(client,{usuarioId:sol.advogado_id,solicitacaoId:sol.id,tipo:'documento_enviado',titulo:'Novo documento no caso',descricao:payload.nome,referencia:'/advogado/painel?secao=documentos',chaveEvento:`documento:avulso:${rows[0].id}`})
    }
    return mapDocumento(rows[0])
  })
}

async function getDocumento(casoId, documentoId, cidadaoId) {
  const { rows } = await query(
    `SELECT d.*
     FROM documentos_casos d
     INNER JOIN casos c ON c.id = d.caso_id
     WHERE d.id = $1
       AND d.caso_id = $2
       AND c.cidadao_id = $3`,
    [documentoId, casoId, cidadaoId]
  )

  if (!rows[0]) throw new ApiError(404, 'Documento não encontrado.')
  return mapDocumento(rows[0], true)
}

async function deleteDocumento(casoId, documentoId, cidadaoId) {
  const { rows } = await query(
    `DELETE FROM documentos_casos d
     USING casos c
     WHERE d.id = $1
       AND d.caso_id = $2
       AND c.id = d.caso_id
       AND c.cidadao_id = $3
       AND d.pedido_id IS NULL
       AND NOT EXISTS (SELECT 1 FROM solicitacoes_atendimento s WHERE s.caso_id=d.caso_id AND s.status='aceita')
     RETURNING d.*`,
    [documentoId, casoId, cidadaoId]
  )

  if (!rows[0]) throw new ApiError(404, 'Documento não encontrado.')
  return mapDocumento(rows[0])
}

module.exports = {
  create,
  listByCidadao,
  getOwned,
  updateStatus,
  close,
  listDocumentos,
  createDocumento,
  getDocumento,
  deleteDocumento,
  mapCaso
}
