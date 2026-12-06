CREATE TABLE IF NOT EXISTS documentos_solicitados (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  solicitacao_id UUID NOT NULL REFERENCES solicitacoes_atendimento(id) ON DELETE CASCADE,
  nome VARCHAR(180) NOT NULL,
  observacao TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'solicitado'
    CHECK (status IN ('solicitado', 'enviado', 'em_analise', 'aprovado', 'reenvio_solicitado')),
  criado_por UUID NOT NULL REFERENCES usuarios(id),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE documentos_casos ADD COLUMN IF NOT EXISTS pedido_id UUID REFERENCES documentos_solicitados(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_pedidos_documentos_solicitacao ON documentos_solicitados(solicitacao_id, criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_arquivos_documentos_pedido ON documentos_casos(pedido_id, criado_em DESC);
CREATE TABLE IF NOT EXISTS eventos_documentos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pedido_id UUID NOT NULL REFERENCES documentos_solicitados(id) ON DELETE CASCADE,
  arquivo_id UUID REFERENCES documentos_casos(id) ON DELETE SET NULL,
  ator_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  tipo VARCHAR(40) NOT NULL,
  descricao TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_eventos_documentos_pedido ON eventos_documentos(pedido_id, criado_em, id);
