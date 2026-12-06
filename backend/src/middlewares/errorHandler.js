const ApiError = require('../utils/ApiError')

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  const bloqueioSimulacao = error.code === '23514' && error.constraint === 'simulacao_sem_verificacao'
  const statusCode = error instanceof ApiError ? error.statusCode : bloqueioSimulacao ? 409 : 500
  if (statusCode >= 500) {
    console.error(JSON.stringify({
      event: 'api_error',
      requestId: req.headers['x-vercel-id'] || null,
      method: req.method,
      path: req.path,
      name: error.name,
      code: error.code || null,
      message: error.message
    }))
  }
  const payload = {
    erro: bloqueioSimulacao
      ? 'Este perfil está marcado como simulação e não pode ser aprovado como advogado verificado.'
      : statusCode === 500 ? 'Erro interno do servidor.' : error.message
  }

  if (error.details) payload.detalhes = error.details
  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    payload.stack = error.stack
  }

  return res.status(statusCode).json(payload)
}

module.exports = errorHandler
