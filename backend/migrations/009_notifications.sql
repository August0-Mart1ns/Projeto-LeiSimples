CREATE TABLE IF NOT EXISTS notificacoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  solicitacao_id UUID REFERENCES solicitacoes_atendimento(id) ON DELETE CASCADE,
  tipo VARCHAR(64) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  descricao TEXT,
  referencia VARCHAR(180),
  chave_evento VARCHAR(180),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lido_em TIMESTAMPTZ,
  UNIQUE (usuario_id, chave_evento)
);
CREATE INDEX IF NOT EXISTS idx_notificacoes_usuario ON notificacoes(usuario_id, criado_em DESC);
