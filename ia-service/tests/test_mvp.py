import unittest
from classifier import classify
from guidance import build_response


class MVPClassifierSmokeTests(unittest.TestCase):
    def test_exemplos_de_areas(self):
        examples = {
            'Meu banco cobrou um seguro que não autorizei': 'bancario',
            'Fui demitido e acho que a rescisão está errada': 'trabalhista',
            'Meu senhorio não quer devolver a caução': 'inquilino',
            'Me cobraram depois de cancelar o plano': 'consumidor',
            'O plano de saúde negou minha cirurgia': 'consumidor',
            'Quero entender como funciona a guarda do meu filho': 'familia',
        }
        for text, expected in examples.items():
            with self.subTest(text=text):
                self.assertEqual(classify(text)[0], expected)

    def test_nao_forca_especialidade_fora_do_escopo(self):
        for text in ['Tenho um problema complicado', 'Quero entender aposentadoria no INSS']:
            with self.subTest(text=text):
                area, clarify = classify(text)
                self.assertIsNone(area)
                self.assertTrue(clarify)

    def test_retorno_sem_score_juridico(self):
        result = build_response('Meu banco cobrou um seguro que não autorizei', 'bancario')
        self.assertIsNone(result['score_abusividade'])
        self.assertIsNone(result['confianca'])
        self.assertEqual(result['origem_analise'], 'classificador_local')
        self.assertTrue(result['documentos_necessarios'])


if __name__ == '__main__':
    unittest.main()
