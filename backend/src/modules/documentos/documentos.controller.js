const service=require('./documentos.service')
async function list(req,res){res.json(await service.list(req.validated.params.id,req.user))}
async function solicitar(req,res){res.status(201).json({documento:await service.solicitar(req.validated.params.id,req.user,req.validated.body)})}
async function enviar(req,res){res.status(201).json({arquivo:await service.enviar(req.validated.params.id,req.validated.params.pedidoId,req.user,req.validated.body)})}
async function revisar(req,res){res.json({documento:await service.revisar(req.validated.params.id,req.user,req.validated.body)})}
async function eventos(req,res){res.json({eventos:await service.eventos(req.validated.params.id,req.user)})}
async function arquivo(req,res){res.json({documento:await service.arquivo(req.validated.params.id,req.user)})}
module.exports={list,solicitar,enviar,revisar,eventos,arquivo}
