
let equipamentosOS = [];
let ordensCadastradas = [];
let ordemEditando = null;

// ==========================================
// AUTENTICAÇÃO E PERMISSÕES
// ==========================================

function obterTokenOS() {
    return localStorage.getItem('token');
}

function obterPerfilOS() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        return usuario?.perfil?.toUpperCase() || '';
    } catch (erro) {
        return '';
    }
}

function podeCriarOS() {
    return ['ADMIN', 'ATENDENTE'].includes(obterPerfilOS());
}

function podeEditarOS() {
    return ['ADMIN', 'TECNICO'].includes(obterPerfilOS());
}

function podeExcluirOS() {
    return obterPerfilOS() === 'ADMIN';
}

function headersAutenticacaoOS(incluirJson = false) {
    const headers = {
        Authorization: `Bearer ${obterTokenOS()}`
    };

    if (incluirJson) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

// ==========================================
// CARREGAR CLIENTES
// ==========================================

async function carregarClientesOS(clienteSelecionado = '') {
    const select = document.getElementById('os-cliente');
    if (!select) return;

    try {
        const resposta = await fetch('/api/clientes', {
            headers: headersAutenticacaoOS()
        });

        if (!resposta.ok) {
            throw new Error('Erro ao carregar clientes.');
        }

        const clientes = await resposta.json();

        select.innerHTML = '<option value="">Selecione um cliente</option>';

        clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = cliente.nome;
            select.appendChild(option);
        });

        select.value = clienteSelecionado || '';

    } catch (erro) {
        console.error(erro);
    }
}

// ==========================================
// CARREGAR EQUIPAMENTOS
// ==========================================

async function carregarEquipamentosOS() {
    try {
        const resposta = await fetch('/api/equipamentos', {
            headers: headersAutenticacaoOS()
        });

        if (!resposta.ok) {
            throw new Error('Erro ao carregar equipamentos.');
        }

        equipamentosOS = await resposta.json();

    } catch (erro) {
        console.error(erro);
    }
}

// ==========================================
// FILTRAR EQUIPAMENTOS
// ==========================================

function filtrarEquipamentosOS(equipamentoSelecionado = '') {
    const clienteId = document.getElementById('os-cliente').value;
    const select = document.getElementById('os-equipamento');

    if (!select) return;

    select.innerHTML = '';

    if (!clienteId) {
        select.innerHTML = '<option value="">Selecione primeiro um cliente</option>';
        select.disabled = true;
        return;
    }

    const filtrados = equipamentosOS.filter(e =>
        String(e.cliente_id || e.clienteId) === String(clienteId)
    );

    select.innerHTML = '<option value="">Selecione um equipamento</option>';

    filtrados.forEach(e => {
        const option = document.createElement('option');
        option.value = e.id;
        option.textContent = `${e.tipo} - ${e.marca} ${e.modelo}`;
        select.appendChild(option);
    });

    select.disabled = filtrados.length === 0;

    if (equipamentoSelecionado) {
        select.value = String(equipamentoSelecionado);
    }
}

// ==========================================
// MOSTRAR OU OCULTAR FORMULÁRIO
// ==========================================

function mostrarFormularioOS() {
    const painel = document.querySelector(
        '#pagina-ordens .painel'
    );

    if (painel) {
        painel.style.display = 'block';
    }
}

function ocultarFormularioOS() {
    const painel = document.querySelector(
        '#pagina-ordens .painel'
    );

    if (painel) {
        painel.style.display = 'none';
    }
}

// ==========================================
// CADASTRAR E EDITAR ORDEM
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
    const formulario = document.getElementById('form-os');

    if (!formulario) return;

    document.getElementById('os-cliente')
        ?.addEventListener('change', () => filtrarEquipamentosOS());

    formulario.addEventListener('submit', async event => {
        event.preventDefault();

        if (!ordemEditando && !podeCriarOS()) {
            alert('Você não tem permissão para criar ordens.');
            return;
        }

        if (ordemEditando && !podeEditarOS()) {
            alert('Você não tem permissão para editar ordens.');
            return;
        }

        const dados = {
            clienteId: Number(document.getElementById('os-cliente').value),
            equipamentoId: Number(document.getElementById('os-equipamento').value),
            tecnicoId: document.getElementById('os-tecnico').value
                ? Number(document.getElementById('os-tecnico').value)
                : null,
            relatoDefeito: document.getElementById('os-relato').value.trim(),
            laudoTecnico: document.getElementById('os-laudo').value.trim(),
            status: document.getElementById('os-status').value,
            valorServico: Number(document.getElementById('os-valor').value)
        };

        if (!dados.clienteId || !dados.equipamentoId) {
            alert('Selecione o cliente e o equipamento.');
            return;
        }

        try {
            const resposta = await fetch(
                ordemEditando
                    ? `/api/ordens-servico/${ordemEditando}`
                    : '/api/ordens-servico',
                {
                    method: ordemEditando ? 'PATCH' : 'POST',
                    headers: headersAutenticacaoOS(true),
                    body: JSON.stringify(dados)
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro ||
                    resultado.erros?.join('\n') ||
                    resultado.mensagem ||
                    'Erro ao salvar ordem.'
                );
            }

            alert(resultado.mensagem || 'Ordem salva com sucesso!');

            cancelarEdicaoOS();

            await carregarOrdensOS();

            if (typeof carregarDashboard === 'function') {
                await carregarDashboard();
            }

        } catch (erro) {
            console.error(erro);
            alert(erro.message);
        }
    });
});

// ==========================================
// LISTAR ORDENS
// ==========================================

async function carregarOrdensServico() {
    await carregarOrdensOS();
}

async function carregarOrdensOS() {
    try {
        const resposta = await fetch('/api/ordens-servico', {
            headers: headersAutenticacaoOS()
        });

        if (!resposta.ok) {
            throw new Error('Erro ao carregar ordens.');
        }

        ordensCadastradas = await resposta.json();
        renderizarOrdensOS(ordensCadastradas);

    } catch (erro) {
        console.error(erro);
    }
}

// ==========================================
// MOSTRAR ORDENS E BOTÕES
// ==========================================

function renderizarOrdensOS(ordens) {
    const tabela = document.getElementById('lista-os');

    if (!tabela) return;

    tabela.innerHTML = '';

    if (!ordens.length) {
        const linha = document.createElement('tr');
        const td = document.createElement('td');

        td.colSpan = 9;
        td.textContent = 'Nenhuma ordem de serviço cadastrada.';

        linha.appendChild(td);
        tabela.appendChild(linha);
        return;
    }

    ordens.forEach(os => {
        const linha = document.createElement('tr');

        const valores = [
            os.id,
            os.protocolo,
            os.cliente_nome,
            `${os.equipamento_tipo || ''} ${os.equipamento_marca || ''} ${os.equipamento_modelo || ''}`,
            os.tecnico_nome || 'Não definido',
            os.status,
            Number(os.valor_servico || 0).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL'
            }),
            os.aberto_em
                ? new Date(os.aberto_em).toLocaleDateString('pt-BR')
                : ''
        ];

        valores.forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor ?? '';
            linha.appendChild(td);
        });

        const acoes = document.createElement('td');

        // ADMIN e TÉCNICO podem editar
        if (podeEditarOS()) {
            const editar = document.createElement('button');
            editar.textContent = 'Editar';
            editar.type = 'button';
            editar.style.marginRight = '5px';
            editar.onclick = () => editarOS(os);

            acoes.appendChild(editar);
        }

        // Somente ADMIN pode excluir
        if (podeExcluirOS()) {
            const excluir = document.createElement('button');
            excluir.textContent = 'Excluir';
            excluir.type = 'button';
            excluir.style.backgroundColor = '#dc3545';
            excluir.style.color = '#fff';
            excluir.onclick = () => excluirOS(os.id);

            acoes.appendChild(excluir);
        }

        linha.appendChild(acoes);
        tabela.appendChild(linha);
    });
}

// ==========================================
// EDITAR ORDEM
// ==========================================

async function editarOS(os) {
    if (!podeEditarOS()) {
        alert('Você não tem permissão para editar ordens.');
        return;
    }

    ordemEditando = os.id;

    mostrarFormularioOS();

    await carregarClientesOS(os.cliente_id);

    filtrarEquipamentosOS(os.equipamento_id);

    document.getElementById('os-protocolo').value = os.protocolo || '';
    document.getElementById('os-relato').value = os.relato_defeito || '';
    document.getElementById('os-laudo').value = os.laudo_tecnico || '';
    document.getElementById('os-status').value = os.status || 'ABERTA';
    document.getElementById('os-valor').value = os.valor_servico || 0;
    document.getElementById('os-tecnico').value = os.tecnico_id || '';

    // O técnico só pode atualizar os dados técnicos e o status.
    // Não deve alterar cliente, equipamento ou valor.
    if (obterPerfilOS() === 'TECNICO') {
        document.getElementById('os-cliente').disabled = true;
        document.getElementById('os-equipamento').disabled = true;
        document.getElementById('os-valor').disabled = true;
    } else {
        document.getElementById('os-cliente').disabled = false;
        document.getElementById('os-equipamento').disabled = false;
        document.getElementById('os-valor').disabled = false;
    }

    document.getElementById('titulo-form-os').textContent =
        'Editar Ordem de Serviço';

    document.getElementById('btn-salvar-os').textContent =
        'Salvar Alterações';

    document.getElementById('btn-cancelar-os').style.display =
        'inline-block';

    document.getElementById('pagina-ordens').scrollIntoView({
        behavior: 'smooth'
    });
}

// ==========================================
// CANCELAR EDIÇÃO
// ==========================================

function cancelarEdicaoOS() {
    ordemEditando = null;

    const formulario = document.getElementById('form-os');

    if (formulario) {
        formulario.reset();
    }

    document.getElementById('os-cliente').disabled = false;
    document.getElementById('os-equipamento').disabled = true;
    document.getElementById('os-valor').disabled = false;

    document.getElementById('titulo-form-os').textContent =
        'Nova Ordem de Serviço';

    document.getElementById('btn-salvar-os').textContent =
        'Cadastrar Ordem de Serviço';

    document.getElementById('btn-cancelar-os').style.display =
        'none';

    const equipamento = document.getElementById('os-equipamento');

    equipamento.innerHTML =
        '<option value="">Selecione um cliente primeiro</option>';

    carregarClientesOS();

    if (obterPerfilOS() === 'TECNICO') {
        ocultarFormularioOS();
    }
}

// ==========================================
// EXCLUIR ORDEM
// ==========================================

async function excluirOS(id) {
    if (!podeExcluirOS()) {
        alert('Somente o administrador pode excluir ordens.');
        return;
    }

    const confirmar = confirm(
        'Deseja realmente excluir esta ordem de serviço?'
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(
            `/api/ordens-servico/${id}`,
            {
                method: 'DELETE',
                headers: headersAutenticacaoOS()
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                resultado.erro ||
                resultado.mensagem ||
                'Erro ao excluir ordem.'
            );
        }

        alert(resultado.mensagem || 'Ordem excluída com sucesso!');

        await carregarOrdensOS();

        if (typeof carregarDashboard === 'function') {
            await carregarDashboard();
        }

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}

// ==========================================
// PESQUISAR ORDENS
// ==========================================

function filtrarOrdensOS() {
    const campo = document.getElementById('pesquisa-os');

    if (!campo) return;

    const pesquisa = campo.value.toLowerCase();

    const filtradas = ordensCadastradas.filter(os =>
        String(os.protocolo || '').toLowerCase().includes(pesquisa) ||
        String(os.cliente_nome || '').toLowerCase().includes(pesquisa)
    );

    renderizarOrdensOS(filtradas);
}
