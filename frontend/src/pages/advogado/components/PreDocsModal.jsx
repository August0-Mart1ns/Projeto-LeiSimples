import { useEffect, useState } from 'react'
import { ArrowLeft, Download } from 'lucide-react'
import { documentosService } from '@/services/api'
import { baixarArquivo, base64ParaBlob } from '@/utils/arquivos'
import Modal from './Modal'
export default function PreviewDocumentoModal({ documento, onClose, onVoltar }) {
  const [arquivo, setArquivo] = useState(null)
  const [url, setUrl] = useState('')
  const [erro, setErro] = useState('')
  useEffect(() => {
    if (!documento?.id) return undefined
    let ativo = true; let criado = ''
    documentosService.arquivo(documento.id).then(({ data }) => {
      if (!ativo) return
      const a = data.documento
      setArquivo(a)
      criado = URL.createObjectURL(base64ParaBlob(a.conteudo_base64, a.tipo_mime))
      setUrl(criado)
    }).catch((e) => { if (ativo) setErro(e.response?.data?.erro || 'Arquivo indisponível.') })
    return () => { ativo = false; if (criado) URL.revokeObjectURL(criado) }
  }, [documento?.id])
  return <Modal largo titulo={documento?.nome || 'Visualizar documento'} onClose={onClose}>
    <button type="button" onClick={onVoltar} className="mb-4 inline-flex items-center gap-2 text-teal"><ArrowLeft size={16}/> Voltar aos documentos</button>
    {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}
    {!url && !erro && <p className="text-sm text-gray-500">Carregando arquivo protegido...</p>}
    {url && <div className="space-y-4">{arquivo.tipo_mime === 'application/pdf' ? <iframe title="Prévia do documento" src={url} className="h-[60vh] w-full" /> : arquivo.tipo_mime.startsWith('image/') ? <img src={url} alt={`Documento ${arquivo.nome}`} className="mx-auto max-h-[60vh] object-contain"/> : <p className="text-sm text-gray-500">Prévia indisponível para este formato. Use o botão abaixo.</p>}<button type="button" onClick={() => baixarArquivo(arquivo)} className="inline-flex items-center gap-2 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white"><Download size={16}/> Baixar</button></div>}
  </Modal>
}
