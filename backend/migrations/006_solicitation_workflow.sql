-- Extensao do fluxo sem alterar migrations ja aplicadas.
ALTER TABLE solicitacoes_atendimento DROP CONSTRAINT IF EXISTS solicitacoes_atendimento_status_check;
ALTER TABLE solicitacoes_atendimento ADD CONSTRAINT solicitacoes_atendimento_status_check
 CHECK (status IN ('pendente', 'em_analise', 'aceita', 'recusada', 'cancelada'));
-- Se existirem duplicatas legadas, resolva-as ANTES de aplicar esta migration.
CREATE UNIQUE INDEX IF NOT EXISTS uq_solicitacao_aberta_por_advogado
 ON solicitacoes_atendimento(caso_id, advogado_id)
 WHERE status IN ('pendente', 'em_analise', 'aceita');
CREATE UNIQUE INDEX IF NOT EXISTS uq_solicitacao_aceita_por_caso
 ON solicitacoes_atendimento(caso_id) WHERE status = 'aceita';
