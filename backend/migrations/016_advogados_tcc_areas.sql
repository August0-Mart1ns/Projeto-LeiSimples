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

  FOR v_perfil IN
    SELECT * FROM (VALUES
      ('Dr. Tiago Prado', 'tiago@leisimples.com', 'TCC-008', ARRAY['bancario']::TEXT[], 'Atuação em contratos bancários, cobranças e revisão de empréstimos.'),
      ('Dra. Marina Coelho', 'marina@leisimples.com', 'TCC-009', ARRAY['consumidor']::TEXT[], 'Atuação em conflitos de consumo, cobranças e problemas com produtos e serviços.'),
      ('Dra. Paula Freitas', 'paula@leisimples.com', 'TCC-010', ARRAY['trabalhista']::TEXT[], 'Atuação em verbas rescisórias, jornada de trabalho e direitos do trabalhador.')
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
