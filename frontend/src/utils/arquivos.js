// Respostas privadas do backend chegam como base64; não há URL pública persistente.
export function base64ParaBlob(conteudo, tipo = 'application/octet-stream') {
  const binario = atob(conteudo)
  const bytes = new Uint8Array(binario.length)
  for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i)
  return new Blob([bytes], { type: tipo })
}
export function baixarArquivo(arquivo) {
  if (!arquivo?.conteudo_base64) throw new Error('Arquivo sem conteúdo disponível.')
  const url = URL.createObjectURL(base64ParaBlob(arquivo.conteudo_base64, arquivo.tipo_mime))
  const link = document.createElement('a')
  link.href = url
  link.download = arquivo.nome || 'documento'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function lerArquivoBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result).split(',')[1])
    r.onerror = () => reject(new Error('Falha ao ler o arquivo.'))
    r.readAsDataURL(file)
  })
}
