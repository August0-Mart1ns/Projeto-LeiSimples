const { z } = require('zod')
module.exports = { idParam: z.object({id: z.string().uuid()}), listQuery: z.object({nao_lidas: z.enum(['true','false']).optional()}) }
