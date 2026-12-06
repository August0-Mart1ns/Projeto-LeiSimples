DO $$
DECLARE
  v_plano_id UUID;
  v_usuario_id UUID;
  v_perfil RECORD;
  v_senha_hash TEXT := '$2a$10$tOYQbv.d2v1oZ2GThJSvEOQnLb.1PhMkG2yjnZ85A3gN.jOwZADFS';
BEGIN
  SELECT id INTO v_plano_id
  FROM planos
  WHERE nome = 'Profissional'
  LIMIT 1;

  IF v_plano_id IS NULL THEN
    INSERT INTO planos (nome, preco_mensal, limite_solicitacoes_mes, ativo)
    VALUES ('Profissional', 129.90, 30, TRUE)
    RETURNING id INTO v_plano_id;
  END IF;

  FOR v_perfil IN
    SELECT * FROM (VALUES
      ('Dra. Camila Nogueira', 'camila@leisimples.com', 'TCC-001', ARRAY['bancario']::TEXT[], 'Atuação em contratos bancários, tarifas e empréstimos consignados.'),
      ('Dra. Fernanda Duarte', 'fernanda@leisimples.com', 'TCC-002', ARRAY['consumidor']::TEXT[], 'Atuação em cobranças, compras, serviços e relações de consumo.'),
      ('Dr. Rafael Azevedo', 'rafael@leisimples.com', 'TCC-003', ARRAY['trabalhista']::TEXT[], 'Atuação em rescisões, jornada de trabalho e verbas trabalhistas.'),
      ('Dra. Isabela Monteiro', 'isabela@leisimples.com', 'TCC-004', ARRAY['familia']::TEXT[], 'Atuação em guarda, pensão alimentícia, divórcio e inventário.'),
      ('Dra. Beatriz Farias', 'beatriz@leisimples.com', 'TCC-005', ARRAY['inquilino']::TEXT[], 'Atuação em contratos de locação, reajustes e reparos em imóveis.'),
      ('Dr. Gustavo Leal', 'gustavo@leisimples.com', 'TCC-006', ARRAY['inquilino']::TEXT[], 'Atuação em conflitos de locação e relações entre inquilinos e proprietários.'),
      ('Dr. Marcos Vieira', 'marcos@leisimples.com', 'TCC-007', ARRAY['idoso']::TEXT[], 'Atuação em direitos da pessoa idosa, benefícios e atendimento prioritário.')
    ) AS perfis(nome, email, numero_oab, areas_atuacao, bio)
  LOOP
    INSERT INTO usuarios (nome, email, senha_hash, tipo, telefone, cidade)
    VALUES (v_perfil.nome, v_perfil.email, v_senha_hash, 'advogado', NULL, 'Pelotas')
    ON CONFLICT (email) DO UPDATE
      SET nome = EXCLUDED.nome,
          senha_hash = EXCLUDED.senha_hash,
          tipo = 'advogado',
          cidade = EXCLUDED.cidade
    RETURNING id INTO v_usuario_id;

    INSERT INTO advogados
      (id, numero_oab, estado_oab, areas_atuacao, bio, verificado, plano_id, telefone, cidade, uf, status_verificacao)
    VALUES
      (v_usuario_id, v_perfil.numero_oab, 'RS', v_perfil.areas_atuacao, v_perfil.bio, FALSE, v_plano_id, NULL, 'Pelotas', 'RS', 'demonstracao')
    ON CONFLICT (id) DO UPDATE
      SET numero_oab = EXCLUDED.numero_oab,
          estado_oab = EXCLUDED.estado_oab,
          areas_atuacao = EXCLUDED.areas_atuacao,
          bio = EXCLUDED.bio,
          verificado = FALSE,
          plano_id = EXCLUDED.plano_id,
          cidade = EXCLUDED.cidade,
          uf = EXCLUDED.uf,
          status_verificacao = 'demonstracao';
  END LOOP;
END $$;
