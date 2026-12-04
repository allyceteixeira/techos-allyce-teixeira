
// ==========================================
// VARIÁVEIS
// ==========================================

let equipamentosCadastrados = [];
let equipamentoEditando = null;

// ==========================================
// AUTENTICAÇÃO E PERMISSÕES
// ==========================================

function obterTokenEquipamento() {
    return localStorage.getItem('token');
}

function obterPerfilEquipamento() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        return usuario?.perfil?.toUpperCase() || '';
    } catch (erro) {
        return '';
    }
}

function podeGerenciarEquipamentos() {
    return ['ADMIN', 'ATENDENTE'].includes(obterPerfilEquipamento());
}

function podeExcluirEquipamentos() {
    return obterPerfilEquipamento() === 'ADMIN';
}

function headersAutenticacaoEquipamento(incluirJson = false) {
    const headers = {
        Authorization: `Bearer ${obterTokenEquipamento()}`
    };

    if (incluirJson) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

// ==========================================
// CARREGAR CLIENTES NO SELECT
// ==========================================

async function carregarClientesSelect(clienteSelecionado = '') {
    const select = document.getElementById('equipamento-cliente');

    if (!select) return;

    select.disabled = true;
    select.innerHTML = '<option value="">Carregando...</option>';

    try {
        const resposta = await fetch('/api/clientes', {
            headers: headersAutenticacaoEquipamento()
        });

        if (!resposta.ok) {
            throw new Error('Erro ao carregar clientes.');
        }

        const clientes = await resposta.json();

        select.innerHTML = '';

        const inicial = document.createElement('option');
        inicial.value = '';
        inicial.textContent = 'Selecione um cliente';
        select.appendChild(inicial);

        if (!Array.isArray(clientes) || clientes.length === 0) {
            inicial.textContent = 'Nenhum cliente cadastrado';
            return;
        }

        clientes.forEach(cliente => {
            const opcao = document.createElement('option');
            opcao.value = cliente.id;
            opcao.textContent = cliente.nome;
            select.appendChild(opcao);
        });

        select.disabled = false;

        if (clienteSelecionado) {
            select.value = String(clienteSelecionado);
        }

    } catch (erro) {
        console.error('Erro ao carregar clientes:', erro);
        select.innerHTML =
            '<option value="">Erro ao carregar clientes</option>';
    }
}

// ==========================================
// LISTAR EQUIPAMENTOS
// ==========================================

async function carregarEquipamentos() {
    try {
        const resposta = await fetch('/api/equipamentos', {
            headers: headersAutenticacaoEquipamento()
        });

        if (!resposta.ok) {
            throw new Error('Erro ao carregar equipamentos.');
        }

        equipamentosCadastrados = await resposta.json();
        renderizarEquipamentos(equipamentosCadastrados);

    } catch (erro) {
        console.error('Erro ao carregar equipamentos:', erro);
    }
}

// ==========================================
// MOSTRAR EQUIPAMENTOS
// ==========================================

function renderizarEquipamentos(equipamentos) {
    const tabela = document.getElementById('lista-equipamentos');

    if (!tabela) return;

    tabela.innerHTML = '';

    equipamentos.forEach(equipamento => {
        const linha = document.createElement('tr');

        const dados = [
            equipamento.id,
            equipamento.cliente_nome || '',
            equipamento.tipo,
            equipamento.marca,
            equipamento.modelo,
            equipamento.numero_serie || equipamento.numeroSerie || ''
        ];

        dados.forEach(dado => {
            const td = document.createElement('td');
            td.textContent = dado || '';
            linha.appendChild(td);
        });

        const acoes = document.createElement('td');

        // ADMIN e ATENDENTE podem editar
        if (podeGerenciarEquipamentos()) {
            const editar = document.createElement('button');
            editar.textContent = 'Editar';
            editar.onclick = () => editarEquipamento(equipamento);

            acoes.appendChild(editar);
        }

        // Somente ADMIN pode excluir
        if (podeExcluirEquipamentos()) {
            const excluir = document.createElement('button');
            excluir.textContent = 'Excluir';
            excluir.onclick = () => excluirEquipamento(equipamento.id);

            acoes.appendChild(excluir);
        }

        linha.appendChild(acoes);
        tabela.appendChild(linha);
    });
}

// ==========================================
// PESQUISAR EQUIPAMENTOS
// ==========================================

function filtrarEquipamentos() {
    const campo = document.getElementById('pesquisa-equipamento');

    if (!campo) return;

    const pesquisa = campo.value.toLowerCase();

    const filtrados = equipamentosCadastrados.filter(equipamento => {
        return [
            equipamento.cliente_nome,
            equipamento.tipo,
            equipamento.marca,
            equipamento.modelo
        ].some(valor =>
            String(valor || '').toLowerCase().includes(pesquisa)
        );
    });

    renderizarEquipamentos(filtrados);
}

// ==========================================
// CADASTRAR E ATUALIZAR EQUIPAMENTO
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('form-equipamento');

    if (!formulario) return;

    formulario.addEventListener('submit', async event => {
        event.preventDefault();

        if (!podeGerenciarEquipamentos()) {
            alert('Você não tem permissão para cadastrar ou editar equipamentos.');
            return;
        }

        const equipamento = {
            clienteId: Number(
                document.getElementById('equipamento-cliente').value
            ),
            tipo: document.getElementById('equipamento-tipo').value.trim(),
            marca: document.getElementById('equipamento-marca').value.trim(),
            modelo: document.getElementById('equipamento-modelo').value.trim(),
            numeroSerie: document.getElementById('equipamento-serie').value.trim(),
            observacoes: document.getElementById('equipamento-observacoes').value.trim()
        };

        if (!equipamento.clienteId) {
            alert('Selecione um cliente.');
            return;
        }

        try {
            const resposta = await fetch(
                equipamentoEditando
                    ? `/api/equipamentos/${equipamentoEditando}`
                    : '/api/equipamentos',
                {
                    method: equipamentoEditando ? 'PATCH' : 'POST',
                    headers: headersAutenticacaoEquipamento(true),
                    body: JSON.stringify(equipamento)
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro ||
                    resultado.erros?.join('\n') ||
                    resultado.mensagem ||
                    'Erro ao salvar equipamento.'
                );
            }

            alert(resultado.mensagem || 'Equipamento salvo com sucesso!');

            cancelarEdicaoEquipamento();

            await carregarEquipamentos();

            if (typeof carregarDashboard === 'function') {
                await carregarDashboard();
            }

        } catch (erro) {
            console.error('Erro ao salvar equipamento:', erro);
            alert(erro.message);
        }
    });
});

// ==========================================
// EDITAR EQUIPAMENTO
// ==========================================

async function editarEquipamento(equipamento) {
    if (!podeGerenciarEquipamentos()) {
        alert('Você não tem permissão para editar equipamentos.');
        return;
    }

    equipamentoEditando = equipamento.id;

    await carregarClientesSelect(
        equipamento.cliente_id || equipamento.clienteId
    );

    document.getElementById('equipamento-tipo').value =
        equipamento.tipo || '';

    document.getElementById('equipamento-marca').value =
        equipamento.marca || '';

    document.getElementById('equipamento-modelo').value =
        equipamento.modelo || '';

    document.getElementById('equipamento-serie').value =
        equipamento.numero_serie || equipamento.numeroSerie || '';

    document.getElementById('equipamento-observacoes').value =
        equipamento.observacoes || '';

    document.getElementById('titulo-form-equipamento').textContent =
        'Editar Equipamento';

    document.getElementById('btn-salvar-equipamento').textContent =
        'Salvar Alterações';

    document.getElementById('btn-cancelar-equipamento').style.display =
        'inline-block';

    window.scrollTo(0, 0);
}

// ==========================================
// CANCELAR EDIÇÃO
// ==========================================

function cancelarEdicaoEquipamento() {
    equipamentoEditando = null;

    const formulario = document.getElementById('form-equipamento');

    if (formulario) {
        formulario.reset();
    }

    document.getElementById('titulo-form-equipamento').textContent =
        'Novo Equipamento';

    document.getElementById('btn-salvar-equipamento').textContent =
        'Cadastrar Equipamento';

    document.getElementById('btn-cancelar-equipamento').style.display =
        'none';

    carregarClientesSelect();
}

// ==========================================
// EXCLUIR EQUIPAMENTO
// ==========================================

async function excluirEquipamento(id) {
    if (!podeExcluirEquipamentos()) {
        alert('Somente o administrador pode excluir equipamentos.');
        return;
    }

    if (!confirm('Deseja realmente excluir este equipamento?')) {
        return;
    }

    try {
        const resposta = await fetch(`/api/equipamentos/${id}`, {
            method: 'DELETE',
            headers: headersAutenticacaoEquipamento()
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                resultado.erro ||
                resultado.mensagem ||
                'Erro ao excluir equipamento.'
            );
        }

        alert(resultado.mensagem || 'Equipamento excluído com sucesso!');

        await carregarEquipamentos();

        if (typeof carregarDashboard === 'function') {
            await carregarDashboard();
        }

    } catch (erro) {
        console.error('Erro ao excluir equipamento:', erro);
        alert(erro.message);
    }
}
