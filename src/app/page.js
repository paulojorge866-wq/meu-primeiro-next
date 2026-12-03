'use client'

import { useState, useEffect, useRef } from 'react'

export default function Home() {
const [autenticado, setAutenticado] = useState(false);
const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [usuarioInput, setUsuarioInput] = useState('')
  const [senhaInput, setSenhaInput] = useState('')
  const [erroLogin, setErroLogin] = useState('')

const [abaAtiva, setAbaAtiva] = useState('cardapio');
  const [produtos, setProdutos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [documento, setDocumento] = useState('')
  const [incluirTaxa, setIncluirTaxa] = useState(true);

  function mudarAba(novaAba) {
  setAbaAtiva(novaAba);
  localStorage.setItem('panas_aba_ativa', novaAba);
}

useEffect(() => {
  const sessaoSalva = localStorage.getItem('panas_autenticado');
  if (sessaoSalva === 'true') {
    setAutenticado(true);
  }

  const abaSalva = localStorage.getItem('panas_aba_ativa');
  if (abaSalva) {
    setAbaAtiva(abaSalva);
  }

  setCarregandoAuth(false);
}, []);

  // 🔴 Estados e lógica para o som da cozinha
  const [somAtivo, setSomAtivo] = useState(false)
  const qtdPedidosAnterior = useRef(0)

  const tocarNotificacao = () => {
    const audio = new Audio('/campainha.mp3')
    audio.play().catch((err) => console.log('Aguardando clique do usuário:', err))
  }

  useEffect(() => {
    if (pedidos.length > qtdPedidosAnterior.current && qtdPedidosAnterior.current > 0 && somAtivo) {
      tocarNotificacao()
    }
    qtdPedidosAnterior.current = pedidos.length
  }, [pedidos, somAtivo])

  // Formulário Produtos
  const [nome, setNome] = useState('')
  const [preco, setPreco] = useState('')
  const [descricao, setDescricao] = useState('')
  const [categoria, setCategoria] = useState('Lanches')
  const [imagem, setImagem] = useState('')
  const [preview, setPreview] = useState('')
  const [editandoId, setEditandoId] = useState(null)
  const [enviando, setEnviando] = useState(false)

const handleImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setImagem(file); // Guarda o ficheiro File para o Cloudinary
      setPreview(URL.createObjectURL(file)); // Atualiza o preview visual
    }
  }
const removerFoto = () => {
    setImagem(null)
    setPreview(null)
  }

  const handleDocumentoChange = (e) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 14) value = value.slice(0, 14)

    if (value.length <= 11) {
      value = value
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    } else {
      value = value
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2')
    }

    setDocumento(value)
  }

  // Filtros e Carrinho
  const [filtroCategoria, setFiltroCategoria] = useState('Todos')
  const [busca, setBusca] = useState('')
  const [carrinho, setCarrinho] = useState([])
  const [mesa, setMesa] = useState('1')

  // Estado de Mesas e Fechamento
  const [mesaSelecionada, setMesaSelecionada] = useState(null)
  const [formaPagamento, setFormaPagamento] = useState('Pix')
  const [produtoExtraId, setProdutoExtraId] = useState('')
  const [qtdExtra, setQtdExtra] = useState(1)
  const [obsExtra, setObsExtra] = useState('')
  const [carregandoFechamento, setCarregandoFechamento] = useState(false)
  const [modalConfirmacao, setModalConfirmacao] = useState(false)
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  

  // Calculadora de Troco e Divisão de Pessoas
  const [valorRecebido, setValorRecebido] = useState('')
  const [qtdPessoasDivisao, setQtdPessoasDivisao] = useState(1)

  // Filtro do Relatório por Período
  const [filtroPeriodoRelatorio, setFiltroPeriodoRelatorio] = useState('hoje')
  const [vendaExpandida, setVendaExpandida] = useState(null)

  // NOVO: Estado para guardar os dados do Cupom do Cliente no momento da impressão
  const [dadosCupomCliente, setDadosCupomCliente] = useState(null)

  function handleLogin(e) {
  e.preventDefault();
  if (usuarioInput === 'admin' && senhaInput === '1234') {
    localStorage.setItem('panas_autenticado', 'true'); // <--- Linha adicionada
    setAutenticado(true);
    setErroLogin('');
  } else {
    setErroLogin('Usuário/senha incorretos!');
  }
}

  function handleLogout() {
  localStorage.removeItem('panas_autenticado'); // <--- Linha adicionada
  setAutenticado(false);
  setUsuarioInput('');
  setSenhaInput('');
}

async function buscarProdutos() {
  try {
    const resposta = await fetch('/api/produtos')
    const dados = await resposta.json()
    console.log("Dados recebidos da API produtos:", dados) // <--- Adiciona esta linha para ver a resposta

    if (Array.isArray(dados)) {
      setProdutos(dados)
      if (dados.length > 0) setProdutoExtraId(dados[0]._id)
    } else {
      setProdutos([])
    }
  } catch (erro) {
    console.error(erro)
    setProdutos([])
  } finally {
    setCarregando(false)
  }
}

  async function buscarPedidos() {
    try {
      const resposta = await fetch('/api/pedidos')
      if (!resposta.ok) return setPedidos([])
      const dados = await resposta.json()
      if (Array.isArray(dados)) setPedidos(dados)
    } catch (erro) {
      setPedidos([])
    }
  }

  useEffect(() => {
    if (autenticado) {
      buscarProdutos()
      buscarPedidos()

      const interval = setInterval(() => {
        buscarPedidos()
      }, 3000)

      return () => clearInterval(interval)
    }
  }, [autenticado])

  // CARRINHO & OBSERVAÇÕES
  function adicionarAoCarrinho(produto) {
    setCarrinho((prev) => {
      const ex = prev.find((i) => i._id === produto._id)
      if (ex) return prev.map((i) => (i._id === produto._id ? { ...i, quantidade: i.quantidade + 1 } : i))
      return [...prev, { ...produto, quantidade: 1, observacao: '' }]
    })
  }

  function atualizarObsCarrinho(id, obsText) {
    setCarrinho((prev) => prev.map((i) => (i._id === id ? { ...i, observacao: obsText } : i)))
  }

  function alterarQuantidade(id, delta) {
    setCarrinho((prev) =>
      prev.map((i) => (i._id === id ? { ...i, quantidade: i.quantidade + delta } : i)).filter((i) => i.quantidade > 0)
    )
  }

  const valorTotalCarrinho = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0)

  async function finalizarPedido() {
    if (carrinho.length === 0) return
    try {
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mesa: Number(mesa),
          itens: carrinho.map((i) => ({
            nome: i.nome,
            preco: i.preco,
            quantidade: i.quantidade,
            observacao: i.observacao || '',
          })),
          total: valorTotalCarrinho,
          pagamentoStatus: 'Pendente',
        }),
      })
     if (res.ok) {
  setMensagemSucesso(`Pedido da Mesa ${mesa} enviado para a cozinha!`)
  setTimeout(() => setMensagemSucesso(''), 3000)
  setCarrinho([])
  await buscarPedidos()
}
    } catch (erro) {
      console.error(erro)
    }
  }

  async function adicionarItemDiretoNaMesa() {
    if (!mesaSelecionada) return
    const prod = produtos.find((p) => p._id === produtoExtraId) || produtos[0]
    if (!prod) return
    try {
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mesa: Number(mesaSelecionada),
          itens: [
            {
              nome: prod.nome,
              preco: Number(prod.preco),
              quantidade: Number(qtdExtra),
              observacao: obsExtra,
            },
          ],
          total: Number(prod.preco) * Number(qtdExtra),
          pagamentoStatus: 'Pendente',
          documento: documento,
        }),
      })
      if (res.ok) {
        await buscarPedidos()
        setQtdExtra(1)
        setObsExtra('')
        setDocumento('')
      }
    } catch (erro) {
      console.error(erro)
    }
  }

async function cancelarPedido(idPedido) {
  try {
    const res = await fetch(`/api/pedidos?id=${idPedido}`, { method: 'DELETE' });
    if (res.ok) {
      // 1. Aciona o toast de sucesso que criamos
      setMensagemSucesso('Pedido cancelado e estornado com sucesso!');
      
      // 2. Faz o aviso sumir após 3 segundos
      setTimeout(() => setMensagemSucesso(''), 5000);
      
      // 3. Atualiza a lista de pedidos na tela
      await buscarPedidos();
    }
  } catch (erro) {
    console.error('Erro ao cancelar pedido:', erro);
  }
}

  async function atualizarStatusPedido(id, novoStatus) {
    try {
      const res = await fetch(`/api/pedidos?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus }),
      })
      if (res.ok) await buscarPedidos()
    } catch (erro) {
      console.error(erro)
    }
  }

async function fecharContaMesa(numMesa, totalMesa) {
  if (carregandoFechamento) return;

  const abertos = pedidos.filter((p) => Number(p.mesa) === Number(numMesa) && p.pagamentoStatus !== 'Pago');
  if (abertos.length === 0) return;

  const trocoCalculado = formaPagamento === 'Dinheiro' && Number(valorRecebido) >= totalMesa
    ? Number(valorRecebido) - totalMesa
    : 0;

  const codigoFechamento = Date.now().toString();

  try {
    setCarregandoFechamento(true);

    await Promise.all(
      abertos.map((p) =>
        fetch(`/api/pedidos?id=${p._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: 'Concluído',
            pagamentoStatus: 'Pago',
            formaPagamento,
            codigoFechamento,
            valorPago: formaPagamento === 'Dinheiro' ? Number(valorRecebido) : totalMesa,
            troco: trocoCalculado,
            documento: documento
          })
        })
      )
    );

   setMensagemSucesso(`Conta da Mesa ${numMesa} fechada com sucesso!`);
setTimeout(() => setMensagemSucesso(''), 5000);
setMesaSelecionada(null);
await buscarPedidos();

  } catch (erro) {
    console.error('Erro ao fechar mesa:', erro);
  } finally {
    setCarregandoFechamento(false);
  }
}

  // PREPARAR E IMPRIMIR COMPROVANTE DO CLIENTE
 function imprimirComprovanteCliente(dadosMesaOuVenda) {
    let itensCupom = []
    let numMesa = ''
    let subtotalCupom = 0
    let taxaCupom = 0
    let totalCupom = 0
    let formaPag = 'Pix'
    let dataHoraStr = new Date().toISOString()
    let valPago = 0
    let trocoVal = 0
    let docCliente = dadosMesaOuVenda.documento || documento || ''

    // Se for clicado na aba de Mesas (Mesa em aberto)
    if (typeof dadosMesaOuVenda === 'number' || typeof dadosMesaOuVenda === 'string') {
      numMesa = dadosMesaOuVenda
      const pedidosMesa = pedidos.filter((p) => Number(p.mesa) === Number(numMesa) && p.pagamentoStatus !== 'Pago')
      pedidosMesa.forEach((p) => {
        itensCupom.push(...p.itens)
      })

      if (documento && documento.trim() !== '') {
        docCliente = documento
      } else {
        const pedidoComDoc = pedidosMesa.find(p => p.documento && p.documento.trim() !== '')
        if (pedidoComDoc) {
          docCliente = pedidoComDoc.documento
        }
      }
      subtotalCupom = pedidosMesa.reduce((acc, p) => acc + Number(p.total), 0)
      taxaCupom = incluirTaxa ? Number((subtotalCupom * 0.1).toFixed(2)) : 0
      totalCupom = Number((subtotalCupom + taxaCupom).toFixed(2))
      formaPag = formaPagamento
      valPago = Number(valorRecebido) || totalCupom
      trocoVal = valPago > totalCupom ? valPago - totalCupom : 0
    } else {
      // Se for clicado na aba de Relatório (Mesa já paga)
      numMesa = dadosMesaOuVenda.mesa
      itensCupom = dadosMesaOuVenda.itens
      subtotalCupom = dadosMesaOuVenda.subtotal ?? dadosMesaOuVenda.total
      taxaCupom = dadosMesaOuVenda.taxaServico || 0
      totalCupom = dadosMesaOuVenda.total
      formaPag = dadosMesaOuVenda.formaPagamento
      dataHoraStr = dadosMesaOuVenda.data
      valPago = dadosMesaOuVenda.valorPago || totalCupom
      trocoVal = dadosMesaOuVenda.troco || 0

      const docDoBanco = 
        dadosMesaOuVenda?.documento || 
        dadosMesaOuVenda?.itens?.[0]?.documento

      docCliente = docDoBanco || documento || 'CPF-NAO-INFORMADO'
    }

    // Consolida itens repetidos para o cupom
    const itensAgrupados = Object.values(
      itensCupom.reduce((acc, i) => {
        const chave = `${i.nome}_${i.observacao || ''}`
        if (acc[chave]) {
          acc[chave].quantidade += i.quantidade
        } else {
          acc[chave] = { ...i }
        }
        return acc
      }, {})
    )

    setDadosCupomCliente({
      mesa: numMesa,
      itens: itensAgrupados,
      subtotal: subtotalCupom,
      taxaServico: taxaCupom,
      total: totalCupom,
      formaPagamento: formaPag,
      dataHora: dataHoraStr,
      valorPago: valPago,
      troco: trocoVal,
      documento: docCliente
    })

    setTimeout(() => {
      window.print()
    }, 300)
  }

  function iniciarEdicao(produto) {
    setEditandoId(produto._id)
    setNome(produto.nome)
    setPreco(produto.preco)
    setDescricao(produto.descricao || '')
    setCategoria(produto.categoria || 'Lanches')
    setImagem(produto.imagem || '')
  }

  function cancelarEdicao() {
  setEditandoId(null);
  setNome('');
  setPreco('');
  setCategoria('Lanches');
  setDescricao('');
  setImagem(null);
  setPreview(null)
}

async function handleSubmit(e) {
    e.preventDefault();
    if (!nome || !preco) return;
    setEnviando(true);

    try {
      let urlImagem = imagem;

      // Se "imagem" for um ficheiro selecionado (objeto File), envia para o Cloudinary
      if (imagem && typeof imagem !== 'string') {
        const formData = new FormData();
        formData.append('file', imagem);

        const resUpload = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const dataUpload = await resUpload.json();
        if (dataUpload.url) {
          urlImagem = dataUpload.url; // Pega a URL em texto simples!
        }
      }

      // Envia os dados para a API de produtos
      const url = editandoId ? `/api/produtos?id=${editandoId}` : '/api/produtos';
      const res = await fetch(url, {
        method: editandoId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          preco,
          descricao,
          categoria,
          imagem: urlImagem, // Envia apenas a string da URL
        }),
      });

      if (res.ok) {
        cancelarEdicao(); // Limpa imagem e preview!
        await buscarProdutos();
      }
    } catch (erro) {
      console.error(erro);
    } finally {
      setEnviando(false);
    }
  }

  async function handleExcluir(id) {
  try {
    const res = await fetch(`/api/produtos?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMensagemSucesso('Produto excluído com sucesso!');
      setTimeout(() => setMensagemSucesso(''), 5000);
      await buscarProdutos();
    }
  } catch (erro) {
    console.error('Erro ao excluir produto:', erro);
  }
}

  const produtosFiltrados = produtos.filter((p) => {
    const bateuCat = filtroCategoria === 'Todos' || (p.categoria || 'Lanches') === filtroCategoria
    const bateuNome = p.nome.toLowerCase().includes(busca.toLowerCase())
    return bateuCat && bateuNome
  })

  const listaMesas = Array.from({length: 30},(_,i) =>i+1);

  const pedidosPagos = pedidos.filter((p) => p.pagamentoStatus === 'Pago')

const vendasAgrupadas = {}
  pedidosPagos.forEach((p) => {
    const key = p.codigoFechamento || p._id
    if (!vendasAgrupadas[key]) {
      vendasAgrupadas[key] = {
        id: key,
        mesa: p.mesa,
        itens: [...p.itens],
        subtotal: Number(p.total),
        total: Number(p.total),
        formaPagamento: p.formaPagamento || 'Pix',
        data: p.criadoEm,
        valorPago: Number(p.valorPago) || Number(p.total),
        troco: Number(p.troco) || 0,
        documento: p.documento || '',
      }
    } else {
      vendasAgrupadas[key].itens.push(...p.itens)
      vendasAgrupadas[key].subtotal += Number(p.total)
      vendasAgrupadas[key].total += Number(p.total)
    }
  })

  Object.values(vendasAgrupadas).forEach((venda) => {
    const totalCobrado = Number((venda.valorPago - venda.troco).toFixed(2))
    if (totalCobrado > venda.subtotal) {
      venda.taxaServico = Number((totalCobrado - venda.subtotal).toFixed(2))
      venda.total = totalCobrado
    } else {
      venda.taxaServico = 0
      venda.total = venda.subtotal
    }
  })

  const relatorioVendasBruto = Object.values(vendasAgrupadas).sort((a, b) => new Date(b.data) - new Date(a.data))

  const relatorioVendas = relatorioVendasBruto.filter((venda) => {
    if (!venda.data) return true
    const dataVenda = new Date(venda.data)
    const agora = new Date()

    if (filtroPeriodoRelatorio === 'hoje') {
      return dataVenda.toDateString() === agora.toDateString()
    }
    if (filtroPeriodoRelatorio === '7dias') {
      const seteDiasAtras = new Date()
      seteDiasAtras.setDate(agora.getDate() - 7)
      return dataVenda >= seteDiasAtras
    }
    if (filtroPeriodoRelatorio === 'mes') {
      return dataVenda.getMonth() === agora.getMonth() && dataVenda.getFullYear() === agora.getFullYear()
    }
    return true
  })

  const faturamentoTotal = relatorioVendas.reduce((acc, v) => acc + v.total, 0)

  function formatarDataHora(dataISO) {
    if (!dataISO) return 'Data N/I'
    const d = new Date(dataISO)
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (carregandoAuth) {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center font-bold">
      A carregar PANAS...
    </div>
  )
}
  if (!autenticado) {
    return (
      <main className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 sm:p-6">
        <div className="bg-slate-800 border border-slate-700 p-6 sm:p-8 rounded-2xl shadow-2xl max-w-sm w-full">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-extrabold text-amber-500 mb-1"> PANAS</h1>
            <p className="text-xs text-slate-400">Acesso Restrito</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Usuário</label>
              <input
                type="text"
                value={usuarioInput}
                onChange={(e) => setUsuarioInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Senha</label>
              <input
                type="password"
                value={senhaInput}
                onChange={(e) => setSenhaInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            {erroLogin && <p className="text-xs text-red-400 text-center font-semibold">{erroLogin}</p>}
            <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 rounded text-sm transition-all shadow-lg">
              Entrar
            </button>
          </form>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-900 text-white p-3 sm:p-6">

    {/* TOAST / NOTIFICAÇÃO TEMPORÁRIA */}
      {mensagemSucesso && (
        <div className="fixed top-5 right-5 bg-emerald-600 text-white font-medium px-5 py-3 rounded-xl shadow-2xl z-50 animate-bounce flex items-center gap-2 border border-emerald-500/30 backdrop-blur-md">
          <span className="text-lg">✅</span>
          <span>{mensagemSucesso}</span>
        </div>
      )}
      
      {/* ==================================================================== */}
      {/* ESTILOS DE IMPRESSÃO EXCLUSIVOS PARA O CUPOM DO CLIENTE (PRINT ONLY)  */}
      {/* ==================================================================== */}
      <style jsx global>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .only-print {
            display: block !important;
          }
        }
        @media screen {
          .only-print {
            display: none !important;
          }
        }
      `}</style>

      {/* CUPOM TÉRMICO / COMPROVANTE DO CLIENTE (Aparece apenas ao imprimir) */}
      {dadosCupomCliente && (
        <div className="only-print max-w-xs mx-auto text-black font-mono text-xs p-2">
<div className="text-center border-b border-black pb-2 mb-2">
  <h1 className="text-base font-bold">PANAS</h1>
  <p className="text-[10px]">Comprovante de Consumo</p>
  <p className="text-[10px] mt-1">Data/Hora: {formatarDataHora(dadosCupomCliente.dataHora)}</p>
  <p className="text-sm font-bold mt-1">MESA {dadosCupomCliente.mesa}</p>
<p className="text-[10px] mt-1">
  CPF/CNPJ: {dadosCupomCliente?.documento || 'CPF-NAO-INFORMADO'}
</p>
</div>

          <table className="w-full text-left mb-2 border-b border-black pb-2">
            <thead>
              <tr className="border-b border-black">
                <th className="pb-1">Item</th>
                <th className="pb-1 text-center">Qtd</th>
                <th className="pb-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {dadosCupomCliente.itens.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-1">
                    {item.nome}
                    {item.observacao && <span className="block text-[9px] font-normal">({item.observacao})</span>}
                  </td>
                  <td className="py-1 text-center">{item.quantidade}x</td>
                  <td className="py-1 text-right">R$ {(item.preco * item.quantidade).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-1 text-right font-bold border-b border-black pb-2 mb-2">
            {dadosCupomCliente.taxaServico > 0 && (
              <>
                <p className="text-[10px] font-normal">Subtotal: R$ {dadosCupomCliente.subtotal.toFixed(2)}</p>
                <p className="text-[10px] font-normal">Taxa de Serviço (10%): R$ {dadosCupomCliente.taxaServico.toFixed(2)}</p>
              </>
            )}
            <p className="text-sm">TOTAL: R$ {dadosCupomCliente.total.toFixed(2)}</p>
            <p className="text-[10px] font-normal">Forma Pagto: {dadosCupomCliente.formaPagamento}</p>
            {dadosCupomCliente.formaPagamento === 'Dinheiro' && (
              <>
                <p className="text-[10px] font-normal">Valor Recebido: R$ {dadosCupomCliente.valorPago.toFixed(2)}</p>
                <p className="text-[10px] font-normal">Troco: R$ {dadosCupomCliente.troco.toFixed(2)}</p>
              </>
            )}
          </div>

          <div className="text-center text-[10px] mt-3">
            <p>Obrigado pela preferência!</p>
            <p>Volte Sempre! 😊</p>
          </div>
        </div>
      )}

      {/* ÁREA VISÍVEL DO SISTEMA (ESCONDIDA DURANTE A IMPRESSÃO) */}
      <div className="no-print">
        <header className="max-w-6xl mx-auto mb-6 flex flex-col md:flex-row justify-between items-center border-b border-slate-700 pb-4 gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-500"> PANAS</h1>
            <p className="text-xs text-slate-400">Atendente: <strong className="text-amber-400">admin</strong></p>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 w-full md:w-auto">
            <div className="grid grid-cols-2 sm:flex bg-slate-800 p-1 rounded-xl border border-slate-700 gap-1 w-full sm:w-auto">
<button onClick={() => mudarAba('cardapio')} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${abaAtiva === 'cardapio' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'}`}>Cardápio</button>
<button onClick={() => mudarAba('mesas')} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${abaAtiva === 'mesas' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'}`}>Mesas</button>
<button onClick={() => mudarAba('cozinha')} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${abaAtiva === 'cozinha' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'}`}>
  🍳 Cozinha
  {pedidos.filter((p) => p.status !== 'Concluído').length > 0 && (
    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1">
      {pedidos.filter((p) => p.status !== 'Concluído').length}
    </span>
  )}
</button>
<button onClick={() => mudarAba('relatorio')} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${abaAtiva === 'relatorio' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'}`}>📊 Relatório</button>
</div>

<button onClick={handleLogout} className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-3 py-1.5 rounded-xl font-bold transition">
  Sair
</button>
</div>
</header>

        <div className="max-w-6xl mx-auto">
          {abaAtiva === 'cardapio' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              
              <section className="bg-slate-800 border border-slate-700 p-4 sm:p-5 rounded-xl shadow-lg lg:sticky lg:top-6 z-10">
                <h2 className="text-lg font-bold mb-4 text-amber-400">{editandoId ? '✏️ Editar Item' : '➕ Cadastrar'}</h2>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:border-amber-500 outline-none" />
                  <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:border-amber-500 outline-none">
                    <option value="Lanches">🍔 Lanches</option><option value="Bebidas">🥤 Bebidas</option><option value="Sobremesas">🍰 Sobremesas</option>
                  </select>
                  <input type="number" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="Preço" className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:border-amber-500 outline-none" />
                  {/* Campo de Upload de Foto com Preview */}
<div className="flex flex-col gap-2 my-2">
  <label className="text-xs font-medium text-slate-300">Foto do Produto</label>
  
<input
  key={imagem ? (typeof imagem === 'string' ? imagem : imagem.name) : 'vazio'}
  type="file"
  accept="image/*"
  onChange={handleImageChange}
  className="text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600"
/>

<input
  type="text"
  placeholder="Ou cole o link da foto (Unsplash, web...)"
  value={typeof imagem === 'string' ? imagem : ''}
  onChange={(e) => {
    const url = e.target.value;
    setImagem(url);
    setPreview(url);
  }}
  className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 text-xs text-slate-100 focus:border-amber-500 outline-none mt-2"
/>

  {/* Exibe a imagem selecionada antes de salvar */}
  {preview && (
    <div className="mt-1 relative w-full rounded-lg overflow-hidden border border-slate-700 p-1">
      <img 
        src={preview} 
        alt="Pré-visualização" 
        className="w-full h-full object-cover"
      />
      <button
      type="button"
      onClick={removerFoto}
      className="mt-1 w-full py-1 px-2 bg-red-600/80 hover:bg-red-600 text-white text-xs font-semibold rounded transition-colors"
    >
      Remover Foto
    </button>
    </div>
  )}

</div>
                <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descrição" className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 text-slate-100" />

<button type="submit" disabled={enviando} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded-md disabled:opacity-50">
  {enviando ? 'Salvando...' : 'Salvar'}
</button>

{editandoId && (
  <button type="button" onClick={cancelarEdicao} className="w-full bg-slate-700 text-slate-200 py-2 rounded-md mt-1">
    Cancelar
  </button>
)}
                </form>
              </section>

              <section className="lg:col-span-2">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 border-b border-slate-700 pb-2 gap-2">
                  <h2 className="text-xl font-bold">Cardápio</h2>
                  <div className="flex flex-wrap gap-1 text-xs">
                    {['Todos', 'Lanches', 'Bebidas', 'Sobremesas'].map((c) => (
                      <button key={c} onClick={() => setFiltroCategoria(c)} className={`px-2.5 py-1 rounded ${filtroCategoria === c ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'}`}>{c}</button>
                    ))}
                  </div>
                </div>
                <input type="text" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar..." className="w-full mb-4 bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm outline-none focus:border-amber-500" />
                {carregando ? <p>Carregando...</p> : (
                  <div className="grid gap-3">
                    {produtosFiltrados.map((p) => (
                      <div key={p._id} className="bg-slate-800 border border-slate-700 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
                        {p.imagem ? <img src={p.imagem} alt={p.nome} className="w-full sm:w-20 h-32 sm:h-20 object-cover rounded-lg flex-shrink-0" /> : <div className="w-full sm:w-20 h-20 bg-slate-900 rounded-lg flex items-center justify-center text-2xl">🍔</div>}
                        <div className="flex-1">
                          <div className="flex items-center gap-2"><h3 className="text-lg font-bold text-amber-400">{p.nome}</h3></div>
                          <p className="text-slate-300 text-xs">{p.descricao}</p>
                        </div>
                        <div className="flex sm:flex-col justify-between sm:items-end w-full sm:w-auto items-center gap-2 border-t sm:border-0 border-slate-700/60 pt-2 sm:pt-0">
                          <span className="text-amber-400 text-sm font-bold">R$ {Number(p.preco).toFixed(2)}</span>
                          <div className="flex gap-1">
                            <button onClick={() => adicionarAoCarrinho(p)} className="bg-amber-500 text-slate-950 font-bold px-2.5 py-1.5 rounded text-xs">+ Pedir</button>
                            <button onClick={() => iniciarEdicao(p)} className="p-1.5 text-xs">✏️</button>
                            <button onClick={() => handleExcluir(p._id)} className="p-1.5 text-xs">🗑️</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-slate-800 border border-slate-700 p-4 sm:p-5 rounded-xl shadow-lg lg:sticky lg:top-6 z-10">
                <h2 className="text-lg font-bold mb-4 text-amber-400 flex justify-between">
                  🛒 Pedido
                  <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">{carrinho.reduce((a, i) => a + i.quantidade, 0)}</span>
                </h2>
                {carrinho.length === 0 ? <p className="text-xs text-slate-400 text-center">Vazio</p> : (
                  <div className="space-y-3">
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {carrinho.map((item) => (
                        <div key={item._id} className="bg-slate-900 p-2 rounded border border-slate-700 text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <div><p className="font-bold text-white">{item.nome}</p><p className="text-slate-400">R$ {(item.preco * item.quantidade).toFixed(2)}</p></div>
                            <div className="flex items-center gap-1.5 bg-slate-800 px-1.5 py-1 rounded">
                              <button onClick={() => alterarQuantidade(item._id, -1)} className="text-amber-400 font-bold px-1">-</button>
                              <span>{item.quantidade}</span>
                              <button onClick={() => alterarQuantidade(item._id, 1)} className="text-amber-400 font-bold px-1">+</button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={item.observacao || ''}
                            onChange={(e) => atualizarObsCarrinho(item._id, e.target.value)}
                            placeholder="✏️ Obs: ex: Sem salada, Maionese à parte..."
                            className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-[11px] text-amber-300 placeholder-slate-500 focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-slate-700 pt-3">
                      <select value={mesa} onChange={(e) => setMesa(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs mb-3 focus:outline-none focus:border-amber-500">
                        {listaMesas.map((n) => <option key={n} value={n}>Mesa {n}</option>)}
                      </select>
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold">Total:</span><span className="text-lg font-bold text-amber-400">R$ {valorTotalCarrinho.toFixed(2)}</span>
                      </div>
                      <button onClick={finalizarPedido} className="w-full bg-green-500 hover:bg-green-600 text-slate-950 font-bold py-2 rounded text-sm transition-all">Enviar para Cozinha</button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {abaAtiva === 'mesas' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 bg-slate-800 border border-slate-700 p-4 sm:p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold mb-4 text-amber-400 border-b border-slate-700 pb-3">🪑 Gestão do Salão</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {listaMesas.map((numMesa) => {
                    const pedidosMesa = pedidos.filter((p) => Number(p.mesa) === numMesa && p.pagamentoStatus !== 'Pago')
                    const ocupada = pedidosMesa.length > 0
                    const totalMesa = pedidosMesa.reduce((acc, p) => acc + Number(p.total), 0)
                    return (
                      <button key={numMesa} onClick={() => setMesaSelecionada(numMesa)} className={`p-4 rounded-xl border text-center transition-all ${mesaSelecionada === numMesa ? 'ring-2 ring-amber-400' : ''} ${ocupada ? 'bg-red-500/10 border-red-500/40 text-red-400' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'}`}>
                        <p className="text-xs font-bold uppercase mb-1">Mesa {numMesa}</p>
                        <p className="text-base sm:text-lg font-extrabold">{ocupada ? `R$ ${totalMesa.toFixed(2)}` : 'LIVRE'}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 p-4 sm:p-6 rounded-xl shadow-lg lg:sticky lg:top-6 z-10">
                {!mesaSelecionada ? (
                  <div className="text-center py-12 text-slate-400"><p className="text-3xl mb-2">👈</p><p className="text-sm font-semibold">Selecione uma mesa</p></div>
                ) : (
                  (() => {
                  const pedidosMesa = pedidos.filter((p) => Number(p.mesa) === Number(mesaSelecionada) && p.pagamentoStatus !== 'Pago')
const totalMesa = pedidosMesa.reduce((acc, p) => acc + Number(p.total), 0)
const totalComTaxa = incluirTaxa ? totalMesa * 1.1 : totalMesa

const valorRecebidoNum = Number(valorRecebido) || 0
const trocoCalculado = valorRecebidoNum > totalComTaxa ? valorRecebidoNum - totalComTaxa : 0
const valorPorPessoa = totalComTaxa / (Number(qtdPessoasDivisao) || 1)

                    return (
                      <div>
                        <div className="flex justify-between items-center border-b border-slate-700 pb-3 mb-4">
                          <h3 className="text-xl font-bold text-amber-400">Conta Mesa {mesaSelecionada}</h3>
                          {pedidosMesa.length > 0 && (
                            <button
                              onClick={() => imprimirComprovanteCliente(mesaSelecionada)}
                              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-2.5 py-1 rounded transition-all shadow"
                            >
                              🖨️ Cupom Cliente
                            </button>
                          )}
                        </div>
                        
                        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl mb-4 space-y-2">
                          <label className="block text-xs font-bold text-amber-400">➕ Lançamento Extra:</label>
                          <div className="flex gap-2">
                            <select value={produtoExtraId} onChange={(e) => setProdutoExtraId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-white focus:outline-none">
                              {produtos.map((p) => <option key={p._id} value={p._id}>{p.nome} - R$ {Number(p.preco).toFixed(2)}</option>)}
                            </select>
                            <input type="number" min="1" value={qtdExtra} onChange={(e) => setQtdExtra(e.target.value)} className="w-12 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-white text-center focus:outline-none" />
                          </div>
                          <input
                            type="text"
                            value={obsExtra}
                            onChange={(e) => setObsExtra(e.target.value)}
                            placeholder="✏️ Obs extra (opcional)..."
                            className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-amber-300 focus:outline-none"
                          />
                          <button onClick={adicionarItemDiretoNaMesa} className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-1.5 rounded text-xs transition-all">+ Lançar na Mesa</button>
                        </div>
                        {/* Campo CPF / CNPJ do Cliente da Mesa */}
<div className="flex flex-col gap-1 mb-3">
  <label className="text-xs font-medium text-slate-300">CPF ou CNPJ para a Nota/Recibo</label>
  <input
    type="text"
    value={documento}
    onChange={handleDocumentoChange}
    placeholder="000.000.000-00 ou 00.000.000/0001-00"
    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
  />
</div>

                        {pedidosMesa.length === 0 ? (
                          <p className="text-xs text-slate-400 text-center">Sem consumo</p>
                        ) : (
                          <div className="space-y-4">
                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                              {pedidosMesa.map((p) => (
                                <div key={p._id} className="bg-slate-900 p-3 rounded-lg border border-slate-700 text-xs">
                                  <div className="flex justify-between font-bold border-b border-slate-800 pb-1 mb-1">
                                    <span>Pedido #{p._id.slice(-4)}</span>
                                    <div className="flex items-center gap-2">
                                      <span className={p.status === 'Concluído' ? 'text-green-400' : 'text-amber-400'}>
                                        {p.status === 'Concluído' ? '✓ Pronto' : p.status}
                                      </span>
                                      <button
                                        onClick={() => cancelarPedido(p._id)}
                                        className="text-red-400 hover:text-red-300 text-[10px] bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20"
                                        title="Estornar/Cancelar Pedido"
                                      >
                                        ❌ Estornar
                                      </button>
                                    </div>
                                  </div>
                                  {p.itens.map((i, idx) => (
                                    <div key={idx} className="mb-1">
                                      <div className="flex justify-between text-slate-300">
                                        <span>{i.quantidade}x {i.nome}</span><span>R$ {(i.preco * i.quantidade).toFixed(2)}</span>
                                      </div>
                                      {i.observacao && (
                                        <p className="text-[10px] text-amber-400 italic">Obs: {i.observacao}</p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>

                            <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl space-y-2 text-xs">
                              <div className="flex justify-between items-center">
                                <span className="text-slate-400">👥 Dividir conta por pessoas:</span>
                                <input
                                  type="number"
                                  min="1"
                                  value={qtdPessoasDivisao}
                                  onChange={(e) => setQtdPessoasDivisao(e.target.value)}
                                  className="w-14 bg-slate-800 border border-slate-700 rounded p-1 text-center text-white focus:outline-none"
                                />
                              </div>
                              {Number(qtdPessoasDivisao) > 1 && (
                                <div className="flex justify-between text-amber-400 font-bold border-t border-slate-800 pt-1">
                                  <span>Valor por pessoa:</span>
                                  <span>R$ {valorPorPessoa.toFixed(2)}</span>
                                </div>
                              )}

                              <div>
                                <label className="block text-slate-400 mb-1">💳 Forma de Pagamento:</label>
                                <select value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-white focus:outline-none">
                                  <option value="Pix">📱 Pix</option>
                                  <option value="Cartão de Crédito">💳 Cartão de Crédito</option>
                                  <option value="Cartão de Débito">💳 Cartão de Débito</option>
                                  <option value="Dinheiro">💵 Dinheiro</option>
                                </select>
                              </div>

                              {formaPagamento === 'Dinheiro' && (
                                <div className="space-y-1.5 border-t border-slate-800 pt-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">💵 Valor Recebido (R$):</span>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={valorRecebido}
                                      onChange={(e) => setValorRecebido(e.target.value)}
                                      placeholder="0.00"
                                      className="w-20 bg-slate-800 border border-slate-700 rounded p-1 text-right text-green-400 font-bold focus:outline-none"
                                    />
                                  </div>
                                  {valorRecebidoNum > 0 && (
                                    <div className="flex justify-between font-bold text-sm">
                                      <span className="text-slate-300">Troco a devolver:</span>
                                      <span className={trocoCalculado >= 0 ? 'text-green-400' : 'text-red-400'}>
                                        R$ {trocoCalculado.toFixed(2)}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            <div className="border-t border-slate-800 pt-2 space-y-1.5">
  <div className="flex justify-between text-slate-400">
    <span>Subtotal:</span>
    <span className="text-white font-medium">R$ {totalMesa.toFixed(2)}</span>
  </div>

  <label className="flex items-center justify-between text-amber-400 cursor-pointer">
    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={incluirTaxa}
        onChange={(e) => setIncluirTaxa(e.target.checked)}
        className="w-3.5 h-3.5 accent-amber-500 rounded cursor-pointer"
      />
      <span>Taxa de Serviço (10%)</span>
    </div>
    <span className="font-semibold">R$ {(totalMesa * 0.1).toFixed(2)}</span>
  </label>
</div>

                            <div className="border-t border-slate-700 pt-2 space-y-2">
                              <div className="flex justify-between items-center"><span className="text-sm font-bold">Total da Mesa:</span><span className="text-2xl font-extrabold text-green-400">R$ {(incluirTaxa ? totalMesa * 1.1 : totalMesa).toFixed(2)}</span></div>
                              <button 
  disabled={carregandoFechamento}
  onClick={() => fecharContaMesa(mesaSelecionada, incluirTaxa ? totalMesa * 1.1 : totalMesa)} 
  className={`w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition-colors ${carregandoFechamento ? 'opacity-50 cursor-not-allowed' : ''}`}
>
  {carregandoFechamento ? 'A fechar mesa...' : 'Fechar Mesa'}
</button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })()
                )}
              </div>
            </div>
          )}

          {abaAtiva === 'cozinha' && (
            <section className="bg-slate-800 border border-slate-700 p-4 sm:p-6 rounded-xl shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-6 text-amber-400 flex justify-between items-center flex-wrap gap-2">
  <span>👨‍🍳 Pedidos na Cozinha</span>
  
  <div className="flex items-center gap-2">
    <button
      onClick={() => setSomAtivo(!somAtivo)}
      className={`text-xs px-3 py-1.5 rounded font-bold transition-colors ${
        somAtivo ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
      }`}
    >
      {somAtivo ? '🔔 Som: ON' : '🔕 Som: OFF'}
    </button>

    <button onClick={buscarPedidos} className="text-xs bg-slate-700 px-3 py-1.5 rounded h-full">
      🔄 Atualizar
    </button>
  </div>
</h2>
              
              {pedidos.length === 0 ? <p className="text-center text-slate-400 py-10">Nenhum pedido realizado.</p> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {pedidos.map((p) => {
                    const estaConcluido = p.status === 'Concluído'
                    return (
                      <div 
                        key={p._id} 
                        className={`border rounded-xl p-4 shadow-lg transition-all ${
                          estaConcluido 
                            ? 'bg-slate-950/60 border-slate-800 opacity-60' 
                            : p.status === 'Em Preparo' 
                            ? 'bg-slate-900 border-blue-500/50' 
                            : 'bg-slate-900 border-yellow-500/50'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-2">
  <div className="flex items-center gap-2">
    <span className="bg-amber-500/20 text-amber-400 font-extrabold px-2 py-0.5 rounded text-xs">
      MESA {p.mesa}
    </span>
    
    {/* Horário de chegada destacado */}
 <span className="text-xl font-black text-red-500 font-mono">
  {p.criadoEm 
    ? new Date(p.criadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) 
    : (p.hora || '19:45')}
</span>
  </div>

  <span className={`text-xs font-bold ${
    estaConcluido ? 'text-green-400' : p.status === 'Em Preparo' ? 'text-blue-400' : 'text-yellow-500'
  }`}>
    {estaConcluido ? '✓ Concluído' : p.status}
  </span>
</div>

                        <div className="space-y-1.5 mb-3">
                          {p.itens.map((i, idx) => (
                            <div key={idx} className="text-xs text-slate-200">
                              <div className="flex justify-between font-semibold">
                                <span>{i.quantidade}x {i.nome}</span>
                              </div>
                              {i.observacao && (
                                <p className="text-[11px] text-amber-400 font-bold bg-amber-500/10 p-1 rounded mt-0.5">
                                  ⚠️ Obs: {i.observacao}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {p.status === 'Pendente' && (
                          <button onClick={() => atualizarStatusPedido(p._id, 'Em Preparo')} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 rounded text-xs transition-all">
                            Iniciar Preparo
                          </button>
                        )}
                        {p.status === 'Em Preparo' && (
                          <button onClick={() => atualizarStatusPedido(p._id, 'Concluído')} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-1.5 rounded text-xs transition-all">
                            Concluir Pedido (Pronto)
                          </button>
                        )}
                        {estaConcluido && (
                          <div className="w-full bg-slate-800 text-slate-400 text-center py-1 rounded text-[11px] font-semibold border border-slate-700">
                            Pronto e entregue
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          {abaAtiva === 'relatorio' && (
            <section className="bg-slate-800 border border-slate-700 p-4 sm:p-6 rounded-xl shadow-lg space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-700 pb-3 gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-amber-400">
                  📊 Relatório de Vendas (Gerência)
                </h2>

                <div className="flex items-center gap-1.5 text-xs bg-slate-900 p-1 rounded-lg border border-slate-700 w-full sm:w-auto">
                  <button
                    onClick={() => setFiltroPeriodoRelatorio('hoje')}
                    className={`px-2.5 py-1 rounded font-bold transition-all flex-1 sm:flex-none ${
                      filtroPeriodoRelatorio === 'hoje' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Hoje
                  </button>
                  <button
                    onClick={() => setFiltroPeriodoRelatorio('7dias')}
                    className={`px-2.5 py-1 rounded font-bold transition-all flex-1 sm:flex-none ${
                      filtroPeriodoRelatorio === '7dias' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    7 Dias
                  </button>
                  <button
                    onClick={() => setFiltroPeriodoRelatorio('mes')}
                    className={`px-2.5 py-1 rounded font-bold transition-all flex-1 sm:flex-none ${
                      filtroPeriodoRelatorio === 'mes' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Este Mês
                  </button>
                  <button
                    onClick={() => setFiltroPeriodoRelatorio('todos')}
                    className={`px-2.5 py-1 rounded font-bold transition-all flex-1 sm:flex-none ${
                      filtroPeriodoRelatorio === 'todos' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Todos
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl">
                  <p className="text-xs text-slate-400 mb-1">Faturamento no Período</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-green-400">R$ {faturamentoTotal.toFixed(2)}</p>
                </div>
                <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl">
                  <p className="text-xs text-slate-400 mb-1">Contas Fechadas no Período</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">{relatorioVendas.length}</p>
                </div>
              </div>

              <div>
                {relatorioVendas.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">Nenhuma conta finalizada neste período.</p>
                ) : (
                  <div className="space-y-3">
                    {relatorioVendas.map((venda) => {
                      const estaAberto = vendaExpandida === venda.id

                      const itensUnicos = Object.values(
                        venda.itens.reduce((acc, i) => {
                          const chave = `${i.nome}_${i.observacao || ''}`
                          if (acc[chave]) {
                            acc[chave].quantidade += i.quantidade
                          } else {
                            acc[chave] = { ...i }
                          }
                          return acc
                        }, {})
                      )

                      return (
                        <div
                          key={venda.id}
                          className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-md transition-all"
                        >
                          <div
                            onClick={() => setVendaExpandida(estaAberto ? null : venda.id)}
                            className="p-3 sm:p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center cursor-pointer hover:bg-slate-800/80 transition-all gap-2"
                          >
                            <div className="flex items-center gap-3">
                              <span className="bg-amber-500/20 text-amber-400 font-extrabold px-3 py-1 rounded-lg text-sm border border-amber-500/30">
                                MESA {venda.mesa}
                              </span>
                              <div>
                                <p className="text-xs font-bold text-white">
                                  Pagamento: <span className="text-slate-300 font-normal">{venda.formaPagamento}</span>
                                </p>
                                <p className="text-[11px] text-amber-400/90 font-semibold">
                                  🕒 {formatarDataHora(venda.data)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 border-t sm:border-0 border-slate-800 pt-2 sm:pt-0">
                              <div className="text-left sm:text-right">
                                <p className="text-xs text-slate-400">Total Pago</p>
                                <p className="text-base sm:text-lg font-extrabold text-green-400">R$ {venda.total.toFixed(2)}</p>
                              </div>
                              <span className="text-amber-400 font-bold text-xs bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                                {estaAberto ? '▲ Ocultar' : '▼ Detalhes'}
                              </span>
                            </div>
                          </div>

                          {estaAberto && (
                            <div className="bg-slate-950 p-3 sm:p-4 border-t border-slate-800 space-y-3">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                                  🧾 Recibo Detalhado da Mesa {venda.mesa}
                                </h4>

                                {venda.documento && (
  <p className="text-xs text-slate-300 font-mono mt-1">
    <strong>CPF/CNPJ:</strong> {venda.documento}
  </p>
)}
                                <button
                                  onClick={() => imprimirComprovanteCliente(venda)}
                                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-2.5 py-1 rounded transition-all shadow"
                                >
                                  🖨️ Cupom Cliente
                                </button>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left">
                                  <thead className="text-slate-400 border-b border-slate-800">
                                    <tr>
                                      <th className="pb-2">Item Consumido</th>
                                      <th className="pb-2 text-center">Qtd</th>
                                      <th className="pb-2 text-right">Preço Un.</th>
                                      <th className="pb-2 text-right">Subtotal</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-900">
                                    {itensUnicos.map((item, idx) => {
                                      const subtotal = Number(item.preco) * Number(item.quantidade)
                                      return (
                                        <tr key={idx} className="text-slate-200">
                                          <td className="py-2 font-medium">
                                            {item.nome}
                                            {item.observacao && (
                                              <span className="block text-[10px] text-amber-400 italic">
                                                Obs: {item.observacao}
                                              </span>
                                            )}
                                          </td>
                                          <td className="py-2 text-center font-bold text-amber-400">{item.quantidade}x</td>
                                          <td className="py-2 text-right text-slate-400">R$ {Number(item.preco).toFixed(2)}</td>
                                          <td className="py-2 text-right font-bold text-white">R$ {subtotal.toFixed(2)}</td>
                                        </tr>
                                      )
                                    })}
                                  </tbody>
                                </table>
                              </div>

                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-t border-slate-800 pt-2 text-xs gap-2">
                                <span className="text-slate-400">
                                  Forma: <strong className="text-white">{venda.formaPagamento}</strong>
                                  {venda.formaPagamento === 'Dinheiro' && (
                                    <span className="ml-2 text-slate-400">
                                      (Pago: R$ {venda.valorPago.toFixed(2)} | Troco: R$ {venda.troco.toFixed(2)})
                                    </span>
                                  )}
                                </span>
                                <div className="text-left sm:text-right space-y-0.5">
                                  {venda.taxaServico > 0 && (
                                    <>
                                      <p className="text-slate-400">Subtotal: R$ {venda.subtotal.toFixed(2)}</p>
                                      <p className="text-emerald-400">Taxa de Serviço (10%): + R$ {venda.taxaServico.toFixed(2)}</p>
                                    </>
                                  )}
                                  <p className="text-amber-400 font-bold">Total Consolidado: R$ {venda.total.toFixed(2)}</p>
                                </div>
                              </div>
                            </div>
                            
                          )}
                        </div>
                        
                      )
                    })}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
      {/* MODAL DE CONFIRMAÇÃO DE FECHAMENTO DE MESA */}
{modalConfirmacao && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 max-w-sm w-full text-center space-y-4 shadow-2xl">
      <h3 className="text-xl font-bold text-white">Confirmar Fechamento</h3>
      <p className="text-slate-300 text-sm">
        Deseja confirmar o pagamento em <strong className="text-amber-400">{formaPagamento}</strong> e fechar a <strong className="text-amber-400">Mesa {mesaSelecionada}</strong>?
      </p>
      {(() => {
  const pedidosDaMesa = pedidos.filter((p) => {
    const mesaPedido = String(p.mesa || '').replace(/\D/g, '');
    const mesaAtual = String(mesaSelecionada || '').replace(/\D/g, '');
    const statusAtivo = !['finalizado', 'cancelado'].includes(
      String(p.status || '').toLowerCase()
    );
    return mesaPedido === mesaAtual && statusAtivo;
  });

  const subtotalMesa = pedidosDaMesa.reduce(
    (acc, p) => acc + (Number(p.preco) || 0) * (Number(p.quantidade) || 1),
    0
  );
  const taxaMesa = subtotalMesa * 0.1;
  const totalCalculado = incluirTaxa ? subtotalMesa + taxaMesa : subtotalMesa;

  return (
    <div className="my-3 p-3 bg-slate-900/60 rounded-lg text-slate-300 text-sm space-y-2 text-left border border-slate-700">
      <div className="flex justify-between">
        <span>Subtotal dos Itens:</span>
        <span className="font-semibold text-white">R$ {subtotalMesa.toFixed(2)}</span>
      </div>

      <label className="flex items-center justify-between text-amber-400 cursor-pointer pt-2 border-t border-slate-800">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={incluirTaxa}
            onChange={(e) => setIncluirTaxa(e.target.checked)}
            className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
          />
          <span>Taxa de Serviço (10%)</span>
        </div>
        <span className="font-semibold">R$ {taxaMesa.toFixed(2)}</span>
      </label>

      <div className="flex justify-between font-bold text-white text-base pt-2 border-t border-slate-700">
        <span>Total a Pagar:</span>
        <span className="text-emerald-400">R$ {totalCalculado.toFixed(2)}</span>
      </div>
    </div>
  );
})()}
      <div className="flex gap-3 justify-center pt-2">
        <button 
          type="button"
          onClick={() => setModalConfirmacao(false)}
          className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-medium transition-colors"
        >
          Cancelar
        </button>
        <button 
          type="button"
          onClick={() => {
            setModalConfirmacao(false);
            const pedidosMesa = pedidos.filter((p) => {
  const mesaPedido = String(p.mesa || '').replace(/\D/g, '');
  const mesaAtual = String(mesaSelecionada || '').replace(/\D/g, '');
  const statusAtivo = !['finalizado', 'cancelado'].includes(
    String(p.status || '').toLowerCase()
  );
  return mesaPedido === mesaAtual && statusAtivo;
});

const subtotal = pedidosMesa.reduce(
  (acc, p) => acc + (Number(p.preco) || 0) * (Number(p.quantidade) || 1),
  0
);
const totalFinal = incluirTaxa ? subtotal * 1.1 : subtotal;

fecharContaMesa(mesaSelecionada, totalFinal);
          }}
          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold transition-colors"
        >
          Confirmar
        </button>
      </div>
    </div>
  </div>
)}
    </main>
    
  );
}