jest.mock('../src/config/db', () => ({query:jest.fn(),transaction:jest.fn()}))
jest.mock('../src/services/email.service', () => ({sendSolicitationStatusEmail:jest.fn().mockResolvedValue(true)}))
jest.mock('../src/modules/ia/ia.service', () => ({ensureCaseAnalysis:jest.fn()}))
jest.mock('../src/modules/notificacoes/notificacoes.service', () => ({create:jest.fn().mockResolvedValue('notification-id')}))
jest.mock('../src/modules/mensagens/mensagens.service', () => ({createWelcome:jest.fn().mockResolvedValue({rows:[{id:'message-id'}]})}))
const db=require('../src/config/db')
const notificacoes=require('../src/modules/notificacoes/notificacoes.service')
const mensagens=require('../src/modules/mensagens/mensagens.service')
const solicitacoes=require('../src/modules/solicitacoes/solicitacoes.service')

beforeEach(()=>jest.clearAllMocks())
const atual={id:'s1',caso_id:'c1',cidadao_id:'cid1',advogado_id:'adv1',status:'pendente',caso_status:'aguardando_advogado'}
function runTransactionWith(client) {db.transaction.mockImplementation((fn)=>fn(client));db.query.mockResolvedValue({rows:[]})}

describe('fluxo transacional de solicitações',()=>{
 test('aceite cria mensagem inicial, evento e notificação uma vez', async()=>{
   const client={query:jest.fn(async(sql)=>{
     if(sql.includes('FOR UPDATE OF c')) return {rows:[atual]}
     if(sql.includes('WHERE caso_id=$1 AND id<>$2 AND status=\'aceita\'')) return {rows:[]}
     if(sql.includes('UPDATE solicitacoes_atendimento SET status=$1')) return {rows:[{...atual,status:'aceita'}]}
     if(sql.includes('RETURNING id,advogado_id')) return {rows:[]}
     return {rows:[]}
   })}
   runTransactionWith(client)
   const res=await solicitacoes.updateStatus('s1','adv1','aceita')
   expect(res.status).toBe('aceita')
   expect(mensagens.createWelcome).toHaveBeenCalledTimes(1)
   expect(notificacoes.create).toHaveBeenCalledWith(client,expect.objectContaining({usuarioId:'cid1',tipo:'atendimento_confirmado'}))
   expect(client.query.mock.calls.some(([sql])=>sql.includes("status='em_atendimento'"))).toBe(true)
 })
 test('não aceita de novo solicitação já respondida',async()=>{
   const client={query:jest.fn().mockResolvedValue({rows:[{...atual,status:'aceita'}]})}
   runTransactionWith(client)
   await expect(solicitacoes.updateStatus('s1','adv1','aceita')).rejects.toMatchObject({statusCode:409})
   expect(mensagens.createWelcome).not.toHaveBeenCalled()
 })
 test('não aceita caso já vinculado a outro advogado',async()=>{
   const client={query:jest.fn(async(sql)=>sql.includes('FOR UPDATE OF c')?{rows:[atual]}:{rows:[{id:'outra'}]})}
   runTransactionWith(client)
   await expect(solicitacoes.updateStatus('s1','adv1','aceita')).rejects.toMatchObject({statusCode:409})
 })
 test('marcar em análise registra o novo estado',async()=>{
   const client={query:jest.fn(async(sql)=>sql.includes('UPDATE solicitacoes_atendimento')?{rows:[{...atual,status:'em_analise'}]}:{rows:[]})}
   runTransactionWith(client)
   const res=await solicitacoes.marcarEmAnalise('s1','adv1')
   expect(res.status).toBe('em_analise')
   expect(client.query.mock.calls.some(([sql])=>sql.includes('INSERT INTO eventos_solicitacoes'))).toBe(true)
 })
})
