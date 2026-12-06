import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import PrivateRoute from '@/components/layout/PrivateRoute'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Cadastro from '@/pages/Cadastro'
import EsqueciSenha from '@/pages/EsqueciSenha'
import RedefinirSenha from '@/pages/RedefinirSenha'
import Perfil from '@/pages/Perfil'
import Legal from '@/pages/Legal'
import Artigos from '@/pages/Artigos'
import ArtigoDetalhe from '@/pages/ArtigoDetalhe'
import Parceiros from '@/pages/Parceiros'
import PainelCidadao from '@/pages/cidadao/PainelCidadao'
import Analise from '@/pages/cidadao/Analise'
import ConversaGuiada from '@/pages/cidadao/ConversaGuiada'
import Resultado from '@/pages/cidadao/Resultado'
import Advogados from '@/pages/cidadao/Advogados'
import Confirmacao from '@/pages/cidadao/Confirmacao'
import PainelAdvogado from '@/pages/advogado/PainelAdvogado'
import PainelAdmin from '@/pages/admin/PainelAdmin'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login tipoInicial="cidadao" />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/esqueci-senha" element={<EsqueciSenha />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="/advogado/login" element={<Login tipoInicial="advogado" />} />
        <Route path="/parceiros" element={<Parceiros />} />
        <Route path="/artigos" element={<Artigos />} />
        <Route path="/artigos/:slug" element={<ArtigoDetalhe />} />
        <Route path="/termos" element={<Legal tipo="termos" />} />
        <Route path="/privacidade" element={<Legal tipo="privacidade" />} />
        <Route path="/aviso-ia" element={<Legal tipo="aviso-ia" />} />

        <Route element={<PrivateRoute tipo="cidadao" />}>
          <Route path="/painel" element={<PainelCidadao />} />
          <Route path="/analisar" element={<Analise />} />
          <Route path="/conversa-guiada" element={<ConversaGuiada />} />
          <Route path="/resultado" element={<Resultado />} />
          <Route path="/advogados" element={<Advogados />} />
          <Route path="/confirmacao" element={<Confirmacao />} />
        </Route>

        <Route element={<PrivateRoute tipo="advogado" />}>
          <Route path="/advogado/painel" element={<PainelAdvogado />} />
        </Route>

        <Route element={<PrivateRoute tipo="admin" />}>
          <Route path="/admin/painel" element={<PainelAdmin />} />
        </Route>

        <Route element={<PrivateRoute />}>
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
