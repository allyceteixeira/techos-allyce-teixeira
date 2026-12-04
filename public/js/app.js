
// ==========================================
// AUTENTICAÇÃO
// ==========================================

function obterToken() {
    return localStorage.getItem('token');
}

function obterUsuario() {
    try {
        return JSON.parse(localStorage.getItem('usuario')) || null;
    } catch (erro) {
        return null;
    }
}

function obterPerfil() {
    const usuario = obterUsuario();
    return usuario?.perfil?.toUpperCase() || '';
}

function headersAutenticacao() {
    return {
        Authorization: `Bearer ${obterToken()}`
    };
}

// Verifica se o usuário possui determinado perfil
function podeAcessar(...perfisPermitidos) {
    return perfisPermitidos.includes(obterPerfil());
}

// ==========================================
// APLICAR PERMISSÕES NA INTERFACE
// ==========================================

function aplicarPermissoesInterface() {
    const perfil = obterPerfil();

    document.querySelectorAll('[data-perfis]').forEach(elemento => {
        const perfisPermitidos = elemento.dataset.perfis
            .split(',')
            .map(p => p.trim().toUpperCase());

        elemento.style.display = perfisPermitidos.includes(perfil)
            ? ''
            : 'none';
    });

    // O técnico só poderá abrir o formulário de OS ao editar uma ordem.
    if (perfil === 'TECNICO') {
        const formularioOS = document.querySelector(
            '#pagina-ordens .painel'
        );

        if (formularioOS) {
            formularioOS.style.display = 'none';
        }
    }
}

// Permite que o arquivo ordens.js mostre o formulário
// quando o técnico selecionar uma ordem para editar.
function mostrarFormularioOSParaEdicao() {
    if (!podeAcessar('ADMIN', 'ATENDENTE', 'TECNICO')) {
        return;
    }

    const formularioOS = document.querySelector(
        '#pagina-ordens .painel'
    );

    if (formularioOS) {
        formularioOS.style.display = 'block';
    }
}

// ==========================================
// MOSTRAR SISTEMA
// ==========================================

function mostrarSistema() {
    document.getElementById('pagina-login').style.display = 'none';
    document.querySelector('.sidebar').style.display = '';
    document.querySelector('main').style.display = '';

    aplicarPermissoesInterface();
}

// ==========================================
// SAIR DO SISTEMA
// ==========================================

function sairSistema() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    location.reload();
}

// Mantém compatibilidade com o nome antigo
function sair() {
    sairSistema();
}

// ==========================================
// LOGIN
// ==========================================

const formularioLogin = document.getElementById('form-login');

if (formularioLogin) {
    formularioLogin.addEventListener('submit', async function (event) {
        event.preventDefault();

        const email = document.getElementById('login-email').value.trim();
        const senha = document.getElementById('login-senha').value;
        const mensagemErro = document.getElementById('login-erro');

        mensagemErro.textContent = '';

        try {
            const resposta = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, senha })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.erro || 'Não foi possível entrar.');
            }

            localStorage.setItem('token', resultado.token);
            localStorage.setItem('usuario', JSON.stringify(resultado.usuario));

            mostrarSistema();
            await mostrarPagina('dashboard');

        } catch (erro) {
            mensagemErro.textContent = erro.message;
        }
    });
}

// ==========================================
// VARIÁVEIS
// ==========================================

let clientesCadastrados = [];
let clienteEditando = null;

// ==========================================
// DASHBOARD
// ==========================================

async function carregarDashboard() {
    try {
        const headers = headersAutenticacao();

        const respostas = await Promise.all([
            fetch('/api/clientes', { headers }),
            fetch('/api/equipamentos', { headers }),
            fetch('/api/ordens-servico', { headers })
        ]);

        if (respostas.some(resposta => !resposta.ok)) {
            throw new Error('Erro ao carregar dados do Dashboard.');
        }

        const [clientes, equipamentos, ordens] = await Promise.all(
            respostas.map(resposta => resposta.json())
        );

        document.getElementById('total-clientes').textContent = clientes.length;
        document.getElementById('total-equipamentos').textContent = equipamentos.length;
        document.getElementById('total-os').textContent = ordens.length;

        document.getElementById('os-andamento').textContent =
            ordens.filter(os => os.status === 'EM_ANDAMENTO').length;

    } catch (erro) {
        console.error('Erro no Dashboard:', erro);
    }
}

// ==========================================
// NAVEGAÇÃO
// ==========================================

async function mostrarPagina(pagina) {

    // Verifica se o usuário está autenticado
    if (!obterToken()) {
        sairSistema();
        return;
    }

    // Somente ADMIN pode acessar usuários
    if (pagina === 'usuarios' && !podeAcessar('ADMIN')) {
        alert('Você não tem permissão para acessar esta página.');
        pagina = 'dashboard';
    }

    const selecionada = document.getElementById('pagina-' + pagina);

    if (!selecionada) {
        return;
    }

    document.querySelectorAll('.pagina').forEach(section => {
        section.style.display = 'none';
    });

    selecionada.style.display = 'block';

    // Ao entrar na página de ordens, o técnico começa sem formulário.
    if (pagina === 'ordens' && podeAcessar('TECNICO')) {
        const formularioOS = document.querySelector(
            '#pagina-ordens .painel'
        );

        if (formularioOS) {
            formularioOS.style.display = 'none';
        }
    }

    try {
        if (pagina === 'clientes') {
            await carregarClientes();
        }

        if (pagina === 'equipamentos') {
            if (typeof carregarClientesSelect === 'function') {
                await carregarClientesSelect();
            }

            if (typeof carregarEquipamentos === 'function') {
                await carregarEquipamentos();
            }
        }

        if (pagina === 'ordens') {
            if (typeof carregarClientesOS === 'function') {
                await carregarClientesOS();
            }

            if (typeof carregarEquipamentosOS === 'function') {
                await carregarEquipamentosOS();
            }

            if (typeof carregarOrdensServico === 'function') {
                await carregarOrdensServico();
            }
        }

        if (pagina === 'dashboard') {
            await carregarDashboard();
        }

        if (pagina === 'usuarios' && podeAcessar('ADMIN')) {
            if (typeof carregarUsuarios === 'function') {
                await carregarUsuarios();
            }
        }

    } catch (erro) {
        console.error('Erro ao abrir página:', erro);
    }
}

// ==========================================
// LISTAR CLIENTES
// ==========================================

async function carregarClientes() {
    try {
        const resposta = await fetch('/api/clientes', {
            headers: headersAutenticacao()
        });

        if (!resposta.ok) {
            throw new Error('Erro ao buscar clientes.');
        }

        clientesCadastrados = await resposta.json();
        renderizarClientes(clientesCadastrados);

    } catch (erro) {
        console.error('Erro ao carregar clientes:', erro);
        alert('Erro ao carregar clientes.');
    }
}

// ==========================================
// RENDERIZAR CLIENTES
// ==========================================

function renderizarClientes(clientes) {
    const tabela = document.getElementById('lista-clientes');

    if (!tabela) return;

    tabela.innerHTML = '';

    clientes.forEach(cliente => {
        const linha = document.createElement('tr');

        const valores = [
            cliente.id,
            cliente.nome,
            cliente.cpf_cnpj || cliente.cpfCnpj,
            cliente.telefone,
            cliente.email,
            cliente.endereco
        ];

        valores.forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor || '';
            linha.appendChild(td);
        });

        const acoes = document.createElement('td');

        // Somente ADMIN e ATENDENTE podem editar ou excluir clientes
        if (podeAcessar('ADMIN', 'ATENDENTE')) {
            const editar = document.createElement('button');
            editar.textContent = 'Editar';
            editar.onclick = () => editarCliente(cliente);

            const excluir = document.createElement('button');
            excluir.textContent = 'Excluir';
            excluir.onclick = () => excluirCliente(cliente.id);

            acoes.appendChild(editar);
            acoes.appendChild(excluir);
        }

        linha.appendChild(acoes);
        tabela.appendChild(linha);
    });
}

// ==========================================
// PESQUISAR CLIENTES
// ==========================================

function filtrarClientes() {
    const campo = document.getElementById('pesquisa-cliente');

    if (!campo) return;

    const pesquisa = campo.value.toLowerCase();

    const filtrados = clientesCadastrados.filter(cliente => {
        const nome = (cliente.nome || '').toLowerCase();

        const documento = (
            cliente.cpf_cnpj || cliente.cpfCnpj || ''
        ).toLowerCase();

        return nome.includes(pesquisa) ||
            documento.includes(pesquisa);
    });

    renderizarClientes(filtrados);
}

// ==========================================
// CADASTRAR E ATUALIZAR CLIENTES
// ==========================================

const formularioCliente = document.getElementById('form-cliente');

if (formularioCliente) {
    formularioCliente.addEventListener('submit', async function (event) {
        event.preventDefault();

        if (!podeAcessar('ADMIN', 'ATENDENTE')) {
            alert('Você não tem permissão para cadastrar ou editar clientes.');
            return;
        }

        const cliente = {
            nome: document.getElementById('nome').value.trim(),
            cpfCnpj: document.getElementById('cpfCnpj').value.trim(),
            telefone: document.getElementById('telefone').value.trim(),
            email: document.getElementById('email').value.trim(),
            endereco: document.getElementById('endereco').value.trim()
        };

        try {
            const resposta = await fetch(
                clienteEditando
                    ? `/api/clientes/${clienteEditando}`
                    : '/api/clientes',
                {
                    method: clienteEditando ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...headersAutenticacao()
                    },
                    body: JSON.stringify(cliente)
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro ||
                    resultado.erros?.join('\n') ||
                    'Erro ao salvar cliente.'
                );
            }

            alert(resultado.mensagem || 'Cliente salvo com sucesso!');

            cancelarEdicao();

            await carregarClientes();
            await carregarDashboard();

            if (typeof carregarClientesSelect === 'function') {
                await carregarClientesSelect();
            }

        } catch (erro) {
            console.error('Erro ao salvar cliente:', erro);
            alert(erro.message);
        }
    });
}

// ==========================================
// EDITAR CLIENTE
// ==========================================

function editarCliente(cliente) {
    if (!podeAcessar('ADMIN', 'ATENDENTE')) {
        alert('Você não tem permissão para editar clientes.');
        return;
    }

    clienteEditando = cliente.id;

    document.getElementById('nome').value = cliente.nome || '';
    document.getElementById('cpfCnpj').value =
        cliente.cpf_cnpj || cliente.cpfCnpj || '';
    document.getElementById('telefone').value = cliente.telefone || '';
    document.getElementById('email').value = cliente.email || '';
    document.getElementById('endereco').value = cliente.endereco || '';

    document.querySelector(
        '#form-cliente button[type="submit"]'
    ).textContent = 'Salvar Alterações';

    document.getElementById('btn-cancelar').style.display = 'inline-block';

    window.scrollTo(0, 0);
}

// ==========================================
// CANCELAR EDIÇÃO
// ==========================================

function cancelarEdicao() {
    clienteEditando = null;

    document.getElementById('form-cliente').reset();

    document.querySelector(
        '#form-cliente button[type="submit"]'
    ).textContent = 'Cadastrar Cliente';

    document.getElementById('btn-cancelar').style.display = 'none';
}

// ==========================================
// EXCLUIR CLIENTE
// ==========================================

async function excluirCliente(id) {
    if (!podeAcessar('ADMIN', 'ATENDENTE')) {
        alert('Você não tem permissão para excluir clientes.');
        return;
    }

    if (!confirm('Deseja realmente excluir este cliente?')) {
        return;
    }

    try {
        const resposta = await fetch(`/api/clientes/${id}`, {
            method: 'DELETE',
            headers: headersAutenticacao()
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro || 'Erro ao excluir cliente.');
        }

        alert(resultado.mensagem || 'Cliente excluído com sucesso!');

        await carregarClientes();
        await carregarDashboard();

        if (typeof carregarClientesSelect === 'function') {
            await carregarClientesSelect();
        }

    } catch (erro) {
        console.error('Erro ao excluir cliente:', erro);
        alert(erro.message);
    }
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    if (obterToken() && obterUsuario()) {
        mostrarSistema();
        mostrarPagina('dashboard');
    }
});
