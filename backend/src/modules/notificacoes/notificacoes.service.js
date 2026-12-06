const { query } = require('../../config/db')
const ApiError = require('../../utils/ApiError')

async function create(client, { usuarioId, solicitacaoId = null, tipo, titulo, descricao = null, referencia = null, chaveEvento = null }) {
  const result = await client.query(
    `INSERT INTO notificacoes (usuario_id, solicitacao_id, tipo, titulo, descricao, referencia, chave_evento)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (usuario_id, chave_evento) DO NOTHING RETURNING id`,
    [usuarioId, solicitacaoId, tipo, titulo, descricao, referencia, chaveEvento]
  )
  return result.rows[0]?.id || null
}

async function list(usuarioId, somenteNaoLidas = false) {
  const { rows } = await query(
    `SELECT id, usuario_id, solicitacao_id, tipo, titulo, descricao, referencia, criado_em, lido_em
       FROM notificacoes WHERE usuario_id=$1 AND ($2::boolean = FALSE OR lido_em IS NULL)
       ORDER BY criado_em DESC LIMIT 100`,
    [usuarioId, somenteNaoLidas]
  )
  return rows
}
async function count(usuarioId) {
  const { rows } = await query('SELECT COUNT(*)::int AS total FROM notificacoes WHERE usuario_id=$1 AND lido_em IS NULL', [usuarioId])
  return rows[0].total
}
async function markRead(usuarioId, id) {
  const { rows } = await query(`UPDATE notificacoes SET lido_em=COALESCE(lido_em,NOW()) WHERE id=$1 AND usuario_id=$2 RETURNING id,lido_em`,[id,usuarioId])
  if (!rows[0]) throw new ApiError(404, 'Notificação não encontrada.')
  return rows[0]
}
async function markAll(usuarioId) {
  const result = await query(`UPDATE notificacoes SET lido_em=NOW() WHERE usuario_id=$1 AND lido_em IS NULL`, [usuarioId])
  return result.rowCount
}
module.exports = { create, list, count, markRead, markAll }
