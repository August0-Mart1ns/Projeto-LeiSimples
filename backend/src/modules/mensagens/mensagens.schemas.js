const {z}=require('zod')
const idParam=z.object({id:z.string().uuid()})
const createBody=z.object({conteudo:z.string().trim().min(1).max(4000)})
module.exports={idParam,createBody}
