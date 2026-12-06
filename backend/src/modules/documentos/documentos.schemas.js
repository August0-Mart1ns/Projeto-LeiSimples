const {z}=require('zod')
const {allowedDocumentTypes,MAX_DOCUMENT_SIZE_BYTES}=require('../casos/casos.schemas')
const uuid=z.string().uuid()
const idParam=z.object({id:uuid})
const envioParam=z.object({id:uuid,pedidoId:uuid})
const solicitarBody=z.object({nome:z.string().trim().min(3).max(180),observacao:z.string().trim().max(1000).optional().nullable()})
const enviarBody=z.object({nome:z.string().trim().min(1).max(180),tipo_mime:z.enum(allowedDocumentTypes),conteudo_base64:z.string().trim().min(10).max(Math.ceil(MAX_DOCUMENT_SIZE_BYTES*1.4)+100),observacao:z.string().trim().max(500).optional().nullable()})
const revisarBody=z.object({status:z.enum(['aprovado','reenvio_solicitado']),observacao:z.string().trim().min(5).max(1000).optional()}).refine(x=>x.status!=='reenvio_solicitado'||Boolean(x.observacao),{path:['observacao'],message:'Informe o motivo do reenvio.'})
module.exports={idParam,envioParam,solicitarBody,enviarBody,revisarBody}
