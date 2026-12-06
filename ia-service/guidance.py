"""Orientações gerais ilustrativas; precisam de validação editorial jurídica antes de produção."""

CATALOG = {
    "bancario": {
        "label": "Bancário",
        "summary": "O relato parece relacionado a serviços ou cobranças de uma instituição financeira.",
        "checks": ["Confirmar quais operações e valores estão sendo questionados.", "Verificar se há contrato ou autorização relacionada à cobrança."],
        "steps": ["Organize os valores, datas e informações da instituição.", "Registre eventuais protocolos de atendimento.", "Procure orientação profissional na área bancária ou do consumidor."],
        "docs": ["Extratos e faturas pertinentes", "Contrato ou comprovante de contratação, se houver", "Protocolos e mensagens relacionados"],
        "questions": ["Qual cobrança ou operação você não reconhece?", "Quando percebeu o problema?"],
    },
    "trabalhista": {
        "label": "Trabalhista",
        "summary": "O relato parece relacionado a uma relação de trabalho ou pagamento laboral.",
        "checks": ["Identificar as datas do vínculo de trabalho.", "Verificar quais pagamentos ou condições estão sendo questionados."],
        "steps": ["Anote quando iniciou e terminou o trabalho, se aplicável.", "Separe registros e comprovantes de pagamentos.", "Procure orientação de profissional da área trabalhista."],
        "docs": ["Carteira de trabalho ou contrato, se houver", "Comprovantes de pagamento", "Registros de comunicação com a empresa"],
        "questions": ["O vínculo de trabalho ainda está ativo?", "O que aconteceu e quando?"],
    },
    "inquilino": {
        "label": "Locação / Inquilinato",
        "summary": "O relato parece ligado a um contrato de aluguel ou conflito de locação.",
        "checks": ["Verificar os termos do contrato de locação.", "Organizar comunicações sobre a situação."],
        "steps": ["Reúna contrato e comunicações relevantes.", "Liste pagamentos, prazos e acontecimentos.", "Busque orientação profissional em locações imobiliárias."],
        "docs": ["Contrato de locação", "Comprovantes de pagamento ou caução", "Vistoria, fotos e mensagens pertinentes"],
        "questions": ["O contrato de aluguel está vigente?", "O conflito envolve cobrança, reparo ou desocupação?"],
    },
    "familia": {
        "label": "Família",
        "summary": "O relato parece relacionado a uma questão familiar que pode exigir orientação especializada.",
        "checks": ["Identificar as pessoas envolvidas e a natureza do pedido.", "Verificar a existência de acordo anterior, sem expor dados de terceiros desnecessariamente."],
        "steps": ["Descreva a situação e eventuais acordos já existentes.", "Organize somente os documentos relevantes.", "Procure orientação profissional em direito de família."],
        "docs": ["Documentos de identificação pertinentes", "Acordos ou decisões existentes, se houver", "Comprovantes relacionados à situação"],
        "questions": ["Há acordo ou decisão anterior?", "Sua dúvida envolve guarda, alimentos ou separação?"],
    },
    "idoso": {
        "label": "Direitos da pessoa idosa",
        "summary": "O relato parece envolver uma situação relativa aos direitos ou atendimento de uma pessoa idosa.",
        "checks": ["Identificar o serviço ou a situação relatada.", "Verificar se existem registros do acontecimento."],
        "steps": ["Registre o que aconteceu e quando.", "Reúna documentos e protocolos necessários, respeitando a privacidade da pessoa envolvida.", "Procure orientação profissional apropriada à situação da pessoa idosa."],
        "docs": ["Registros do atendimento ou da situação", "Protocolos e comunicações pertinentes", "Documentos relacionados, quando necessários"],
        "questions": ["A questão envolve atendimento, acesso a serviço ou outra situação?", "Quando o problema ocorreu?"],
    },
    "consumidor": {
        "label": "Consumidor",
        "summary": "O relato parece relacionado à compra de produto, prestação de serviço ou cobrança ao consumidor.",
        "checks": ["Verificar o que foi contratado, comprado ou cobrado.", "Identificar os contatos já realizados com a empresa."],
        "steps": ["Separe comprovantes e registros de atendimento.", "Anote quando o problema começou e o que já tentou resolver.", "Procure orientação na área de direito do consumidor."],
        "docs": ["Nota fiscal ou comprovante da contratação", "Conversas e protocolos de atendimento", "Comprovantes da cobrança ou defeito"],
        "questions": ["O problema envolve produto, serviço ou cobrança?", "Você já entrou em contato com a empresa?"],
    },
}


def build_response(descricao, area=None, needs_clarification=False, origin="classificador_local"):
    text = descricao.strip()
    if needs_clarification or area not in CATALOG:
        return {
            "area_direito": None, "area_descricao": "Área a confirmar",
            "resumo_problema": text[:260],
            "resumo": "Ainda não há informações suficientes para sugerir uma especialidade com segurança.",
            "direitos": [],
            "proximos_passos": ["Detalhe o que aconteceu, com datas e o tipo de serviço ou relação envolvida.", "Considere orientação humana para definir a especialidade adequada."],
            "documentos_necessarios": [],
            "perguntas_complementares": ["Com quem aconteceu o problema (empresa, banco, trabalho, família ou outro)?", "Qual é sua principal dúvida ou dificuldade?"],
            "mensagem_acolhimento": "Essa triagem é apenas informativa; ainda não foi possível identificar uma especialidade.",
            "status_triagem": "esclarecimento", "origem_analise": origin,
            "score_abusividade": None, "confianca": None, "indicar_defensoria": False,
        }
    info = CATALOG[area]
    return {
        "area_direito": area,
        "area_descricao": info["label"],
        "resumo_problema": text[:260],
        "resumo": info["summary"],
        "direitos": info["checks"],
        "proximos_passos": info["steps"],
        "documentos_necessarios": info["docs"],
        "perguntas_complementares": info["questions"],
        "mensagem_acolhimento": "Encaminhamento inicial para organizar seu relato. A classificação pode precisar de revisão por um profissional.",
        "status_triagem": "classificada", "origem_analise": origin,
        "score_abusividade": None, "confianca": None, "indicar_defensoria": False,
    }
