// =======================================================================
// app.js — Roteiro Prático 01 (ProgWeb 2)
// Exemplos 6 a 8 (jQuery) + Exemplo 9 (LocalStorage) + Atividade 3 (Filtro)
// =======================================================================

// Chave usada no localStorage (Exemplo 9)
const STORAGE_KEY = 'clientes_progweb2';

// Lista de clientes em memória — carregada do localStorage ao iniciar
let listaClientes = carregarDoStorage();

// -----------------------------------------------------------------------
// Exemplo 9 — Persistência Local — Gerenciamento com LocalStorage
// -----------------------------------------------------------------------
function salvarNoStorage(lista) {
  // JSON.stringify() converte o array de objetos em texto para salvar
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

function carregarDoStorage() {
  const dados = localStorage.getItem(STORAGE_KEY);
  // JSON.parse() reconverte o texto salvo de volta para array de objetos
  return dados ? JSON.parse(dados) : [];
}

// -----------------------------------------------------------------------
// Retorna a classe do badge de acordo com o status (Exemplo 4 — .badge)
// -----------------------------------------------------------------------
function badgeStatus(status) {
  switch (status) {
    case 'Ativo':    return 'bg-success';
    case 'Pendente': return 'bg-warning text-dark';
    case 'Inativo':  return 'bg-danger';
    default:         return 'bg-secondary';
  }
}

// -----------------------------------------------------------------------
// Exemplo 8 — jQuery Dinâmico: renderiza a tabela inteira com .append()
// -----------------------------------------------------------------------
function renderizarTabela(filtro = '') {
  const $corpo = $('#tabela-corpo');

  // .empty() limpa todo o conteúdo interno antes de redesenhar
  $corpo.empty();

  const termo = filtro.trim().toLowerCase();
  const listaFiltrada = listaClientes.filter(c =>
    c.nome.toLowerCase().includes(termo)
  );

  if (listaFiltrada.length === 0) {
    $('#mensagem-vazio').removeClass('d-none');
  } else {
    $('#mensagem-vazio').addClass('d-none');
  }

  listaFiltrada.forEach((cliente, index) => {
    const linhaHtml = `
      <tr data-id="${cliente.id}">
        <td class="text-center">${index + 1}</td>
        <td class="fw-bold text-primary">${cliente.nome}</td>
        <td>${cliente.email}</td>
        <td>${cliente.curso}</td>
        <td class="text-center">
          <span class="badge ${badgeStatus(cliente.status)}">${cliente.status}</span>
        </td>
        <td class="text-center">
          <button class="btn btn-sm btn-outline-danger btn-remover" title="Remover">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>`;
    // $('#tabela-corpo').append() insere a nova linha no final da tabela
    $corpo.append(linhaHtml);
  });
}

// -----------------------------------------------------------------------
// Exemplo 7 — jQuery Estético: feedback visual animado (.fadeIn / classes)
// -----------------------------------------------------------------------
function mostrarMensagem(texto, tipo = 'success') {
  $('#mensagem-status')
    .removeClass('d-none alert-success alert-danger')
    .addClass(`alert-${tipo}`)
    .text(texto)
    .hide()
    .fadeIn(300);

  // Some sozinha depois de alguns segundos
  setTimeout(() => {
    $('#mensagem-status').fadeOut(400, function () {
      $(this).addClass('d-none');
    });
  }, 2500);
}

// -----------------------------------------------------------------------
// Inicialização: aguarda o DOM estar pronto ($(document).ready)
// -----------------------------------------------------------------------
$(function () {

  // Renderiza a tabela com os dados recuperados do LocalStorage (Exemplo 9)
  renderizarTabela();

  // Exemplo 6 e 8 — Seleção & Leitura/Escrita + Eventos & Inserção no DOM
  $('#form-cliente').on('submit', function (e) {
    e.preventDefault(); // impede o recarregamento da página

    // $('#id').val() lê o valor digitado pelo usuário nos campos do form
    const novoCliente = {
      id: Date.now(),
      nome: $('#nome').val().trim(),
      email: $('#email').val().trim(),
      curso: $('#curso').val(),
      status: $('#status').val()
    };

    if (!novoCliente.nome || !novoCliente.email) {
      mostrarMensagem('Preencha nome e e-mail antes de cadastrar.', 'danger');
      return;
    }

    listaClientes.push(novoCliente);
    salvarNoStorage(listaClientes);
    renderizarTabela($('#filtro-nome').val());

    mostrarMensagem(`Cliente "${novoCliente.nome}" cadastrado com sucesso!`);

    // Limpa o formulário para o próximo cadastro
    this.reset();
    $('#nome').trigger('focus');
  });

  // Remove um cliente da lista e do localStorage (delegação de evento)
  $('#tabela-corpo').on('click', '.btn-remover', function () {
    const id = Number($(this).closest('tr').data('id'));
    listaClientes = listaClientes.filter(c => c.id !== id);
    salvarNoStorage(listaClientes);
    renderizarTabela($('#filtro-nome').val());
    mostrarMensagem('Cliente removido.', 'danger');
  });

  // Limpa toda a lista (e o localStorage)
  $('#btn-limpar').on('click', function () {
    if (listaClientes.length === 0) return;
    if (confirm('Tem certeza que deseja apagar todos os clientes cadastrados?')) {
      listaClientes = [];
      salvarNoStorage(listaClientes);
      renderizarTabela();
      mostrarMensagem('Lista de clientes limpa.', 'danger');
    }
  });

  // ---------------------------------------------------------------------
  // Atividade 3 — Desafio Extra: Filtro Dinâmico em Tempo Real
  // Evento "input" dispara a cada tecla digitada no campo de busca
  // ---------------------------------------------------------------------
  $('#filtro-nome').on('input', function () {
    renderizarTabela($(this).val());
  });

});
