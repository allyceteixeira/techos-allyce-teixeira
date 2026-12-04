
let usuariosCadastrados = [];
let usuarioEditando = null;

// ==========================================
// AUTENTICAÇÃO E PERMISSÕES
// ==========================================

function obterTokenUsuarios() {
    return localStorage.getItem('token');
}

function obterPerfilUsuarios() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        return usuario?.perfil?.toUpperCase() || '';
    } catch (erro) {
        return '';
    }
}

function usuarioPodeGerenciar() {
    return obterPerfilUsuarios() === 'ADMIN';
}

function headersAutenticacaoUsuarios(incluirJson = false) {
    const headers = {
        Authorization: `Bearer ${obterTokenUsuarios()}`
    };

    if (incluirJson) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

// ==========================================
// LISTAR USUÁRIOS
// ==========================================

async function carregarUsuarios() {
    if (!usuarioPodeGerenciar()) {
        alert('Somente o administrador pode acessar os usuários.');
        return;
    }

    try {
        const resposta = await fetch('/api/usuarios', {
            headers: headersAutenticacaoUsuarios()
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                resultado.erro ||
                resultado.mensagem ||
                'Erro ao buscar usuários.'
            );
        }

        usuariosCadastrados = resultado;
        renderizarUsuarios(usuariosCadastrados);

    } catch (erro) {
        console.error('Erro ao carregar usuários:', erro);
        alert(erro.message);
    }
}

// ==========================================
// MOSTRAR USUÁRIOS
// ==========================================

function renderizarUsuarios(usuarios) {
    const tabela = document.getElementById('lista-usuarios');

    if (!tabela) return;

    tabela.innerHTML = '';

    usuarios.forEach(usuario => {
        const linha = document.createElement('tr');

        const data = usuario.criado_em
            ? new Date(usuario.criado_em).toLocaleDateString('pt-BR')
            : '';

        const valores = [
            usuario.id,
            usuario.nome,
            usuario.email,
            usuario.perfil,
            data
        ];

        valores.forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor || '';
            linha.appendChild(td);
        });

        const acoes = document.createElement('td');

        const editar = document.createElement('button');
        editar.textContent = 'Editar';
        editar.type = 'button';
        editar.onclick = () => editarUsuario(usuario);

        const excluir = document.createElement('button');
        excluir.textContent = 'Excluir';
        excluir.type = 'button';
        excluir.onclick = () => excluirUsuario(usuario.id);

        acoes.appendChild(editar);
        acoes.appendChild(excluir);

        linha.appendChild(acoes);
        tabela.appendChild(linha);
    });
}

// ==========================================
// PESQUISAR USUÁRIOS
// ==========================================

function filtrarUsuarios() {
    if (!usuarioPodeGerenciar()) return;

    const campo = document.getElementById('pesquisa-usuario');

    if (!campo) return;

    const pesquisa = campo.value.toLowerCase();

    const filtrados = usuariosCadastrados.filter(usuario =>
        (usuario.nome || '').toLowerCase().includes(pesquisa) ||
        (usuario.email || '').toLowerCase().includes(pesquisa)
    );

    renderizarUsuarios(filtrados);
}

// ==========================================
// CADASTRAR E EDITAR USUÁRIOS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('form-usuario');

    if (!formulario) return;

    formulario.addEventListener('submit', async event => {
        event.preventDefault();

        if (!usuarioPodeGerenciar()) {
            alert('Você não tem permissão para gerenciar usuários.');
            return;
        }

        const senha = document.getElementById('usuario-senha').value;

        const usuario = {
            nome: document.getElementById('usuario-nome').value.trim(),
            email: document.getElementById('usuario-email').value.trim(),
            perfil: document.getElementById('usuario-perfil').value
        };

        if (senha) {
            usuario.senha = senha;
        }

        if (!usuarioEditando && !senha) {
            alert('Informe uma senha.');
            return;
        }

        try {
            const resposta = await fetch(
                usuarioEditando
                    ? `/api/usuarios/${usuarioEditando}`
                    : '/api/usuarios',
                {
                    method: usuarioEditando ? 'PUT' : 'POST',
                    headers: headersAutenticacaoUsuarios(true),
                    body: JSON.stringify(usuario)
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro ||
                    resultado.erros?.join('\n') ||
                    resultado.mensagem ||
                    'Erro ao salvar usuário.'
                );
            }

            alert(resultado.mensagem || 'Usuário salvo com sucesso!');

            cancelarEdicaoUsuario();

            await carregarUsuarios();

        } catch (erro) {
            console.error('Erro ao salvar usuário:', erro);
            alert(erro.message);
        }
    });
});

// ==========================================
// EDITAR USUÁRIO
// ==========================================

function editarUsuario(usuario) {
    if (!usuarioPodeGerenciar()) {
        alert('Somente o administrador pode editar usuários.');
        return;
    }

    usuarioEditando = usuario.id;

    document.getElementById('usuario-nome').value =
        usuario.nome || '';

    document.getElementById('usuario-email').value =
        usuario.email || '';

    document.getElementById('usuario-senha').value = '';
    document.getElementById('usuario-senha').required = false;

    document.getElementById('usuario-perfil').value =
        usuario.perfil || 'TECNICO';

    document.querySelector(
        '#form-usuario button[type="submit"]'
    ).textContent = 'Salvar Alterações';

    document.getElementById('btn-cancelar-usuario').style.display =
        'inline-block';

    window.scrollTo(0, 0);
}

// ==========================================
// CANCELAR EDIÇÃO
// ==========================================

function cancelarEdicaoUsuario() {
    usuarioEditando = null;

    const formulario = document.getElementById('form-usuario');

    if (!formulario) return;

    formulario.reset();

    document.getElementById('usuario-senha').required = true;

    document.querySelector(
        '#form-usuario button[type="submit"]'
    ).textContent = 'Cadastrar Usuário';

    document.getElementById('btn-cancelar-usuario').style.display =
        'none';
}

// ==========================================
// EXCLUIR USUÁRIO
// ==========================================

async function excluirUsuario(id) {
    if (!usuarioPodeGerenciar()) {
        alert('Somente o administrador pode excluir usuários.');
        return;
    }

    const usuario = usuariosCadastrados.find(
        u => String(u.id) === String(id)
    );

    if (!usuario) return;

    if (!confirm(`Deseja realmente excluir o usuário ${usuario.nome}?`)) {
        return;
    }

    try {
        const resposta = await fetch(`/api/usuarios/${id}`, {
            method: 'DELETE',
            headers: headersAutenticacaoUsuarios()
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                resultado.erro ||
                resultado.mensagem ||
                'Erro ao excluir usuário.'
            );
        }

        alert(resultado.mensagem || 'Usuário excluído com sucesso!');

        await carregarUsuarios();

    } catch (erro) {
        console.error('Erro ao excluir usuário:', erro);
        alert(erro.message);
    }
}
