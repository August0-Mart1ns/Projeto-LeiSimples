const { z } = require('zod')

const idParam = z.object({
  id: z.string().uuid()
})

const verifyAdvogadoBody = z.object({
  status: z.enum(['aprovado', 'rejeitado']),
  motivo: z.string().max(1000).optional().nullable(),
  verificacoes: z.object({
    nome_cna: z.boolean(),
    inscricao_cna: z.boolean(),
    situacao_regular: z.boolean(),
    confirmadv: z.boolean()
  })
})

const removerCasoBody = z.object({
  motivo: z.string().max(1000).optional().nullable()
})

module.exports = {
  idParam,
  verifyAdvogadoBody,
  removerCasoBody
}
