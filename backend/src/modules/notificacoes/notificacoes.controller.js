const service = require('./notificacoes.service')
async function list(req,res) { const notificacoes = await service.list(req.user.id, req.validated.query?.nao_lidas === 'true'); res.json({notificacoes, nao_lidas: await service.count(req.user.id)}) }
async function count(req,res) { res.json({total: await service.count(req.user.id)}) }
async function read(req,res) { res.json({notificacao: await service.markRead(req.user.id,req.validated.params.id)}) }
async function all(req,res) { res.json({atualizadas: await service.markAll(req.user.id)}) }
module.exports={list,count,read,all}
