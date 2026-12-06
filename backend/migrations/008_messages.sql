CREATE TABLE IF NOT EXISTS mensagens_atendimento (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  solicitacao_id UUID NOT NULL REFERENCES solicitacoes_atendimento(id) ON DELETE CASCADE,
  remetente_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  tipo VARCHAR(20) NOT NULL DEFAULT 'manual'
    CHECK (tipo IN ('manual', 'automatica', 'sistema')),
  conteudo TEXT NOT NULL CHECK (char_length(conteudo) BETWEEN 1 AND 4000),
  chave_automacao VARCHAR(150) UNIQUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lido_em TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_mensagens_solicitacao ON mensagens_atendimento(solicitacao_id, criado_em, id);
