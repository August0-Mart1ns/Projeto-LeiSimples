const service=require('./mensagens.service')
async function conversas(req,res){res.json({conversas:await service.conversations(req.user)})}
async function list(req,res){res.json({mensagens:await service.list(req.validated.params.id,req.user)})}
async function send(req,res){res.status(201).json({mensagem:await service.send(req.validated.params.id,req.user,req.validated.body.conteudo)})}
async function read(req,res){res.json({mensagem:await service.markRead(req.validated.params.id,req.user)})}
module.exports={conversas,list,send,read}
