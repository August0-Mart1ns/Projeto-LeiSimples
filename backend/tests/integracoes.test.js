const request = require('supertest')
const createApp = require('../src/app')
const { createDocumentoBody } = require('../src/modules/casos/casos.schemas')
const { decodeFile } = require('../src/modules/documentos/documentos.service')
const { createBody: createMessage } = require('../src/modules/mensagens/mensagens.schemas')
const { revisarBody } = require('../src/modules/documentos/documentos.schemas')

const uuid='00000000-0000-4000-8000-000000000001'

describe('novas integrações - validação e acesso inicial', () => {
  test.each([
    ['/api/notificacoes','get'],
    ['/api/notificacoes/nao-lidas','get'],
    ['/api/mensagens/conversas','get'],
    [`/api/solicitacoes/${uuid}/mensagens`,'get'],
    [`/api/solicitacoes/${uuid}/documentos`,'get'],
    [`/api/documentos/${uuid}/arquivo`,'get'],
    [`/api/solicitacoes/${uuid}/em-analise`,'patch'],
  ])('rejeita requisição não autenticada %s',async(path,method)=>{
    const result=await request(createApp())[method](path)
    expect(result.status).toBe(401)
  })
  test('não permite documento fictício sem conteúdo',()=>{
    expect(createDocumentoBody.safeParse({nome:'arquivo.pdf',tipo_mime:'application/pdf',tamanho_bytes:200}).success).toBe(false)
  })
  test('rejeita PDF cujo conteúdo não é PDF',()=>{
    const conteudo=Buffer.from('texto comum').toString('base64')
    expect(()=>decodeFile(conteudo,'application/pdf')).toThrow(/Conteúdo/)
  })
  test('aceita PDF válido dentro do limite',()=>{
    const conteudo=Buffer.from('%PDF-1.7\n% Teste').toString('base64')
    expect(decodeFile(conteudo,'application/pdf').size).toBeGreaterThan(0)
  })
  test('impede mensagem vazia e grande',()=>{
    expect(createMessage.safeParse({conteudo:'  '}).success).toBe(false)
    expect(createMessage.safeParse({conteudo:'a'.repeat(4001)}).success).toBe(false)
  })
  test('solicitação de reenvio precisa justificar',()=>{
    expect(revisarBody.safeParse({status:'reenvio_solicitado'}).success).toBe(false)
    expect(revisarBody.safeParse({status:'reenvio_solicitado',observacao:'Arquivo ilegível'}).success).toBe(true)
  })
})
