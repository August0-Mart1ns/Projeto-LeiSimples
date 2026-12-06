const { Router } = require('express')
const controller = require('./solicitacoes.controller')
const schemas = require('./solicitacoes.schemas')
const validate = require('../../middlewares/validate')
const asyncHandler = require('../../utils/asyncHandler')
const { authenticate, authorize } = require('../../middlewares/auth')
const mensagensController = require('../mensagens/mensagens.controller')
const mensagensSchemas = require('../mensagens/mensagens.schemas')
const docsController = require('../documentos/documentos.controller')
const docsSchemas = require('../documentos/documentos.schemas')

const router = Router()

router.use(authenticate)

router.get('/', asyncHandler(controller.list))
router.get('/:id/mensagens', authorize('cidadao','advogado'), validate({ params: schemas.idParam }), asyncHandler(mensagensController.list))
router.post('/:id/mensagens', authorize('cidadao','advogado'), validate({ params: schemas.idParam, body: mensagensSchemas.createBody }), asyncHandler(mensagensController.send))
router.get('/:id/documentos', authorize('cidadao','advogado'), validate({ params: schemas.idParam }), asyncHandler(docsController.list))
router.post('/:id/documentos-solicitados', authorize('advogado'), validate({ params: schemas.idParam, body: docsSchemas.solicitarBody }), asyncHandler(docsController.solicitar))
router.post('/:id/documentos/:pedidoId/enviar', authorize('cidadao'), validate({ params: docsSchemas.envioParam, body: docsSchemas.enviarBody }), asyncHandler(docsController.enviar))
router.get('/:id/eventos', validate({ params: schemas.idParam }), asyncHandler(controller.eventos))
router.get('/:id', validate({ params: schemas.idParam }), asyncHandler(controller.detail))
router.patch('/:id/em-analise', authorize('advogado'), validate({ params: schemas.idParam }), asyncHandler(controller.emAnalise))
router.patch('/:id/aceitar', authorize('advogado'), validate({ params: schemas.idParam }), asyncHandler(controller.aceitar))
router.patch('/:id/recusar', authorize('advogado'), validate({ params: schemas.idParam }), asyncHandler(controller.recusar))

module.exports = router
