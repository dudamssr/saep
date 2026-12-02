
const API_URL = 'http://localhost:3000';

const formLogin = document.getElementById('formLogin');
const campoEmail = document.getElementById('email');
const campoSenha = document.getElementById('senha');
const btnLogin = document.getElementById('btnLogin');
const mensagemLogin = document.getElementById('mensagemLogin');
const mostrarSenha = document.getElementById('mostrarSenha');

function exibirMensagem(mensagem, tipo = '') {
    mensagemLogin.textContent = mensagem;
    mensagemLogin.className = `feedback ${tipo}`;
}

mostrarSenha.addEventListener('click', () => {
    const senhaVisivel = campoSenha.type === 'text';

    campoSenha.type = senhaVisivel ? 'password' : 'text';

    mostrarSenha.innerHTML = senhaVisivel
        ? '<i class="fa-solid fa-eye"></i>'
        : '<i class="fa-solid fa-eye-slash"></i>';
});

formLogin.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    if (!email || !senha) {
        exibirMensagem('Preencha o e-mail e a senha.', 'erro');
        return;
    }

    btnLogin.disabled = true;
    btnLogin.textContent = 'Entrando...';
    exibirMensagem('');

    try {
        const resposta = await fetch(`${API_URL}/usuario/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                senha
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                resultado.erro ||
                resultado.mensagem ||
                'E-mail ou senha incorretos.'
            );
        }

        if (!resultado.usuario || !resultado.usuario.nome) {
            throw new Error('Não foi possível carregar os dados do usuário.');
        }

        const usuario = {
            id_usuario: resultado.usuario.id_usuario,
            nome: resultado.usuario.nome,
            email: resultado.usuario.email
        };

        // Salva os dados do usuário, sem armazenar token.
        localStorage.setItem('usuario', JSON.stringify(usuario));
        localStorage.setItem('nomeUsuario', usuario.nome);

        window.location.href = 'index.html';

    } catch (erro) {
        exibirMensagem(erro.message, 'erro');

    } finally {
        btnLogin.disabled = false;
        btnLogin.textContent = 'Entrar';
    }
});
