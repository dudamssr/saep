
const API_URL = 'http://localhost:3000';

let tutores = [];
let pets = [];
let agendamentos = [];

const $ = (id) => document.getElementById(id);

function mostrarMensagem(id, mensagem, tipo = '') {
    const elemento = $(id);
    if (!elemento) return;

    elemento.textContent = mensagem;
    elemento.className = `feedback ${tipo}`;
}

function mostrarToast(mensagem) {
    const toast = $('toast');
    toast.textContent = mensagem;
    toast.classList.add('show');

    clearTimeout(window.toastTimeout);
    window.toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function escapar(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[caractere]);
}

function dataBR(data) {
    if (!data) return '-';

    const d = new Date(data);
    if (Number.isNaN(d.getTime())) return '-';

    return d.toLocaleDateString('pt-BR');
}

function dataHoraBR(data) {
    if (!data) return '-';

    const d = new Date(data);
    if (Number.isNaN(d.getTime())) return '-';

    return d.toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
}

function dataLocalInput(data) {
    const d = new Date(data);
    if (Number.isNaN(d.getTime())) return '';

    const pad = n => String(n).padStart(2, '0');

    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function obterLista(resposta) {
    if (Array.isArray(resposta)) return resposta;

    if (Array.isArray(resposta?.dados)) return resposta.dados;
    if (Array.isArray(resposta?.usuarios)) return resposta.usuarios;
    if (Array.isArray(resposta?.tutores)) return resposta.tutores;
    if (Array.isArray(resposta?.pets)) return resposta.pets;
    if (Array.isArray(resposta?.agendamentos)) return resposta.agendamentos;

    return [];
}

async function requisicao(endpoint, metodo = 'GET', dados = null) {
    const opcoes = {
        method: metodo,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (dados !== null) {
        opcoes.body = JSON.stringify(dados);
    }

    let resposta;

    try {
        resposta = await fetch(`${API_URL}${endpoint}`, opcoes);
    } catch (erro) {
        throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está ligado.');
    }

    const texto = await resposta.text();
    let resultado = {};

    try {
        resultado = texto ? JSON.parse(texto) : {};
    } catch {
        resultado = { mensagem: texto };
    }

    if (!resposta.ok) {
        throw new Error(
            resultado.erro ||
            resultado.mensagem ||
            `Erro ${resposta.status} na requisição.`
        );
    }

    return resultado;
}

/* INICIALIZAÇÃO DIRETA DO SISTEMA */

function iniciarSistema() {
    $('nomeUsuario').textContent = 'Administrador';
    $('nomeBoasVindas').textContent = 'Administrador';

    carregarTudo();
}

/* NAVEGAÇÃO */

const titulos = {
    inicio: 'Visão geral',
    tutores: 'Gerenciamento de tutores',
    pets: 'Gerenciamento de pets',
    agendamentos: 'Gerenciamento de agendamentos'
};

function abrirPagina(pagina) {
    if (!titulos[pagina]) return;

    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });

    document.querySelectorAll('.nav-item').forEach(n => {
        n.classList.toggle('active', n.dataset.page === pagina);
    });

    $(`pagina-${pagina}`).classList.add('active');
    $('tituloPagina').textContent = titulos[pagina];

    $('sidebar').classList.remove('open');

    if (pagina === 'tutores') carregarTutores();
    if (pagina === 'pets') carregarPets();
    if (pagina === 'agendamentos') carregarAgendamentos();
}

document.querySelectorAll('.nav-item').forEach(botao => {
    botao.addEventListener('click', () => abrirPagina(botao.dataset.page));
});

$('menuToggle').addEventListener('click', () => {
    $('sidebar').classList.toggle('open');
});

/* CARREGAMENTO GERAL */

async function carregarTudo() {
    try {
        await Promise.all([
            carregarTutores(),
            carregarPets(),
            carregarAgendamentos()
        ]);

        atualizarDashboard();

    } catch (erro) {
        mostrarToast(erro.message);
    }
}

/* TUTORES */

async function carregarTutores() {
    try {
        const resposta = await requisicao('/tutor');
        tutores = obterLista(resposta);

        renderizarTutores();
        atualizarSelectTutores();
        atualizarDashboard();

    } catch (erro) {
        $('listaTutores').innerHTML =
            `<tr><td colspan="5">${escapar(erro.message)}</td></tr>`;
        throw erro;
    }
}

function renderizarTutores(filtro = '') {
    const tbody = $('listaTutores');

    const termo = filtro.toLowerCase();

    const filtrados = tutores.filter(t => {
        const conteudo = [
            t.nome,
            t.email,
            t.telefone,
            t.cpf
        ].join(' ').toLowerCase();

        return conteudo.includes(termo);
    });

    if (!filtrados.length) {
        tbody.innerHTML = '<tr><td colspan="5">Nenhum tutor encontrado.</td></tr>';
        return;
    }

    tbody.innerHTML = filtrados.map(t => `
        <tr>
            <td><strong>${escapar(t.nome)}</strong></td>
            <td>${escapar(t.cpf || 'Protegido')}</td>
            <td>${escapar(t.telefone)}</td>
            <td>${escapar(t.email || '-')}</td>
            <td>
                <div class="action-buttons">
                    <button title="Editar" onclick="editarTutor(${Number(t.id_tutor)})">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="delete" title="Excluir" onclick="excluirTutor(${Number(t.id_tutor)})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

$('btnBuscarTutor').addEventListener('click', () => {
    renderizarTutores($('buscaTutor').value);
});

$('buscaTutor').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        e.preventDefault();
        renderizarTutores($('buscaTutor').value);
    }
});

$('formTutor').addEventListener('submit', async e => {
    e.preventDefault();

    const id = $('tutorId').value;

    const dados = {
        nome: $('tutorNome').value.trim(),
        cpf: $('tutorCpf').value.replace(/\D/g, ''),
        email: $('tutorEmail').value.trim() || null,
        telefone: $('tutorTelefone').value.trim(),
        endereco: $('tutorEndereco').value.trim() || null
    };

    const botao = $('btnSalvarTutor');
    botao.disabled = true;

    try {
        if (id) {
            await requisicao(`/tutor/${id}`, 'PUT', dados);
            mostrarToast('Tutor atualizado com sucesso!');
        } else {
            await requisicao('/tutor', 'POST', dados);
            mostrarToast('Tutor cadastrado com sucesso!');
        }

        limparFormularioTutor();
        await carregarTutores();

    } catch (erro) {
        mostrarMensagem('mensagemTutor', erro.message, 'error');
    } finally {
        botao.disabled = false;
    }
});

function editarTutor(id) {
    const tutor = tutores.find(t => Number(t.id_tutor) === Number(id));

    if (!tutor) return mostrarToast('Tutor não encontrado.');

    if (tutor.cpf_criptografado || !tutor.cpf) {
        mostrarToast('O CPF não está disponível para edição. Preserve o CPF já cadastrado.');
    }

    $('tutorId').value = tutor.id_tutor;
    $('tutorNome').value = tutor.nome || '';
    $('tutorCpf').value = tutor.cpf || '';
    $('tutorEmail').value = tutor.email || '';
    $('tutorTelefone').value = tutor.telefone || '';
    $('tutorEndereco').value = tutor.endereco || '';

    $('tituloFormTutor').textContent = 'Editar tutor';
    $('btnSalvarTutor').innerHTML = '<i class="fa-solid fa-check"></i> Salvar alterações';
    $('cancelarTutor').classList.remove('hidden');

    $('pagina-tutores').scrollIntoView({ behavior: 'smooth' });
}

function limparFormularioTutor() {
    $('formTutor').reset();
    $('tutorId').value = '';
    $('tituloFormTutor').textContent = 'Cadastrar tutor';
    $('btnSalvarTutor').innerHTML = '<i class="fa-solid fa-plus"></i> Salvar tutor';
    $('cancelarTutor').classList.add('hidden');
    mostrarMensagem('mensagemTutor', '');
}

$('cancelarTutor').addEventListener('click', limparFormularioTutor);

async function excluirTutor(id) {
    const tutor = tutores.find(t => Number(t.id_tutor) === Number(id));

    if (!confirm(`Deseja realmente excluir o tutor ${tutor?.nome || ''}?`)) return;

    try {
        await requisicao(`/tutor/${id}`, 'DELETE');
        mostrarToast('Tutor excluído.');
        await carregarTutores();
        await carregarPets();
    } catch (erro) {
        mostrarToast(erro.message);
    }
}

/* PETS */

async function carregarPets() {
    try {
        const resposta = await requisicao('/pet');
        pets = obterLista(resposta);

        renderizarPets();
        atualizarSelectPets();
        atualizarDashboard();

    } catch (erro) {
        $('listaPets').innerHTML =
            `<tr><td colspan="6">${escapar(erro.message)}</td></tr>`;
        throw erro;
    }
}

function nomeTutor(id) {
    const tutor = tutores.find(t => Number(t.id_tutor) === Number(id));
    return tutor?.nome || 'Tutor não identificado';
}

function renderizarPets() {
    const tbody = $('listaPets');

    if (!pets.length) {
        tbody.innerHTML = '<tr><td colspan="6">Nenhum pet cadastrado.</td></tr>';
        return;
    }

    tbody.innerHTML = pets.map(p => `
        <tr>
            <td><strong>${escapar(p.nome)}</strong></td>
            <td>${escapar(p.especie)}</td>
            <td>${escapar(p.raca || '-')}</td>
            <td>${escapar(p.sexo)}</td>
            <td>${escapar(p.tutor?.nome || nomeTutor(p.id_tutor))}</td>
            <td>
                <div class="action-buttons">
                    <button class="delete" title="Excluir" onclick="excluirPet(${Number(p.id_pet)})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function atualizarSelectTutores() {
    $('petTutor').innerHTML =
        '<option value="">Selecione um tutor</option>' +
        tutores.map(t =>
            `<option value="${Number(t.id_tutor)}">${escapar(t.nome)}</option>`
        ).join('');
}

$('formPet').addEventListener('submit', async e => {
    e.preventDefault();

    const dados = {
        nome: $('petNome').value.trim(),
        id_tutor: Number($('petTutor').value),
        especie: $('petEspecie').value,
        raca: $('petRaca').value.trim() || null,
        sexo: $('petSexo').value,
        data_nascimento: $('petNascimento').value
            ? new Date(`${$('petNascimento').value}T12:00:00`).toISOString()
            : null,
        observacoes: $('petObservacoes').value.trim() || null
    };

    const botao = $('btnSalvarPet');
    botao.disabled = true;

    try {
        await requisicao('/pet', 'POST', dados);

        mostrarToast('Pet cadastrado com sucesso!');
        $('formPet').reset();

        await carregarPets();

    } catch (erro) {
        mostrarMensagem('mensagemPet', erro.message, 'error');
    } finally {
        botao.disabled = false;
    }
});

async function excluirPet(id) {
    if (!confirm('Deseja realmente excluir este pet?')) return;

    try {
        await requisicao(`/pet/${id}`, 'DELETE');
        mostrarToast('Pet excluído.');
        await carregarPets();
    } catch (erro) {
        mostrarToast(erro.message);
    }
}


async function carregarAgendamentos() {
    try {
        const resposta = await requisicao('/agendamento');
        agendamentos = obterLista(resposta);

        renderizarAgendamentos();
        atualizarDashboard();

    } catch (erro) {
        $('listaAgendamentos').innerHTML =
            `<div class="empty-state">${escapar(erro.message)}</div>`;
        throw erro;
    }
}

function atualizarSelectPets() {
    $('agendamentoPet').innerHTML =
        '<option value="">Selecione um pet</option>' +
        pets.map(p =>
            `<option value="${Number(p.id_pet)}">${escapar(p.nome)} - ${escapar(p.especie)}</option>`
        ).join('');
}

function dadosPetAgendamento(a) {
    return a.pet || pets.find(p => Number(p.id_pet) === Number(a.id_pet)) || {};
}

function dadosTutorAgendamento(a) {
    const pet = dadosPetAgendamento(a);

    return pet.tutor ||
        tutores.find(t => Number(t.id_tutor) === Number(pet.id_tutor)) ||
        {};
}

function renderizarAgendamentos() {
    const container = $('listaAgendamentos');

    if (!agendamentos.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-calendar"></i>
                <p>Nenhum agendamento cadastrado.</p>
            </div>`;
        return;
    }

    const ordenados = [...agendamentos].sort((a, b) =>
        new Date(a.data_hora) - new Date(b.data_hora)
    );

    const grupos = {};

    ordenados.forEach(a => {
        const data = new Date(a.data_hora);

        if (Number.isNaN(data.getTime())) return;

        const chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;

        if (!grupos[chave]) grupos[chave] = [];
        grupos[chave].push(a);
    });

    container.innerHTML = Object.entries(grupos).map(([chave, lista]) => {
        const [ano, mes] = chave.split('-');

        const titulo = new Date(Number(ano), Number(mes) - 1, 1)
            .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

        return `
            <div class="month-group">
                <div class="month-title">
                    <i class="fa-regular fa-calendar"></i>
                    ${escapar(titulo)}
                </div>

                ${lista.map(a => {
                    const data = new Date(a.data_hora);
                    const pet = dadosPetAgendamento(a);
                    const tutor = dadosTutorAgendamento(a);

                    const status = String(a.status || 'Agendado')
                        .toLowerCase()
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '');

                    return `
                        <div class="appointment-card">
                            <div class="appointment-date">
                                <strong>${String(data.getDate()).padStart(2, '0')}</strong>
                                <small>${data.toLocaleDateString('pt-BR', { month: 'short' })}</small>
                            </div>

                            <div class="appointment-info">
                                <h4>${escapar(a.motivo)} · ${escapar(pet.nome || 'Pet não identificado')}</h4>
                                <p>
                                    <i class="fa-regular fa-clock"></i> ${dataHoraBR(a.data_hora)}
                                    <br>
                                    <i class="fa-solid fa-user"></i> Tutor: ${escapar(tutor.nome || 'Não identificado')}
                                    <br>
                                    <i class="fa-solid fa-paw"></i> Espécie: ${escapar(pet.especie || '-')}
                                </p>
                                ${a.observacoes ? `<p>Observações: ${escapar(a.observacoes)}</p>` : ''}
                            </div>

                            <div class="appointment-actions">
                                <span class="status ${status}">${escapar(a.status || 'Agendado')}</span>
                                <button title="Alterar data" onclick="abrirModalData(${Number(a.id_agendamento)})">
                                    <i class="fa-solid fa-pen"></i>
                                </button>
                            </div>
                        </div>`;
                }).join('')}
            </div>`;
    }).join('');
}

$('formAgendamento').addEventListener('submit', async e => {
    e.preventDefault();

    const dados = {
        id_pet: Number($('agendamentoPet').value),
        data_hora: new Date($('agendamentoData').value).toISOString(),
        motivo: $('agendamentoMotivo').value.trim(),
        status: $('agendamentoStatus').value,
        observacoes: $('agendamentoObservacoes').value.trim() || null
    };

    const botao = $('btnSalvarAgendamento');
    botao.disabled = true;

    try {
        await requisicao('/agendamento', 'POST', dados);

        mostrarToast('Agendamento criado com sucesso!');
        $('formAgendamento').reset();

        await carregarAgendamentos();

    } catch (erro) {
        mostrarMensagem('mensagemAgendamento', erro.message, 'error');
    } finally {
        botao.disabled = false;
    }
});

function abrirModalData(id) {
    const agendamento = agendamentos.find(
        a => Number(a.id_agendamento) === Number(id)
    );

    if (!agendamento) return;

    $('editarAgendamentoId').value = id;
    $('editarAgendamentoData').value = dataLocalInput(agendamento.data_hora);

    $('mensagemEditarData').textContent = '';
    $('modalData').classList.remove('hidden');
}

function fecharModal() {
    $('modalData').classList.add('hidden');
}

$('formEditarData').addEventListener('submit', async e => {
    e.preventDefault();

    const id = $('editarAgendamentoId').value;
    const data = $('editarAgendamentoData').value;

    if (!data) return;

    try {
        await requisicao(`/agendamento/${id}`, 'PUT', {
            data_hora: new Date(data).toISOString()
        });

        fecharModal();
        mostrarToast('Data do agendamento atualizada!');
        await carregarAgendamentos();

    } catch (erro) {
        mostrarMensagem('mensagemEditarData', erro.message, 'error');
    }
});



function atualizarDashboard() {
    $('totalTutores').textContent = tutores.length;
    $('totalPets').textContent = pets.length;
    $('totalAgendamentos').textContent = agendamentos.length;

    const proximos = [...agendamentos]
        .filter(a => new Date(a.data_hora) >= new Date())
        .sort((a, b) => new Date(a.data_hora) - new Date(b.data_hora))
        .slice(0, 5);

    if (!proximos.length) {
        $('resumoAgendamentos').innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-calendar"></i>
                <p>Nenhum próximo atendimento.</p>
            </div>`;
        return;
    }

    $('resumoAgendamentos').innerHTML = `
        <table>
            <thead>
                <tr><th>Data</th><th>Pet</th><th>Tutor</th><th>Motivo</th><th>Status</th></tr>
            </thead>
            <tbody>
                ${proximos.map(a => {
                    const pet = dadosPetAgendamento(a);
                    const tutor = dadosTutorAgendamento(a);

                    return `
                        <tr>
                            <td>${dataHoraBR(a.data_hora)}</td>
                            <td><strong>${escapar(pet.nome || '-')}</strong></td>
                            <td>${escapar(tutor.nome || '-')}</td>
                            <td>${escapar(a.motivo)}</td>
                            <td><span class="status">${escapar(a.status || 'Agendado')}</span></td>
                        </tr>`;
                }).join('')}
            </tbody>
        </table>`;
}


$('tutorCpf').addEventListener('input', e => {
    let valor = e.target.value.replace(/\D/g, '').slice(0, 11);

    valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
    valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
    valor = valor.replace(/(\d{3})(\d{1,2})$/, '$1-$2');

    e.target.value = valor;
});


function iniciarSistema() {
    const usuarioSalvo = localStorage.getItem('usuario');

    if (!usuarioSalvo) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const usuario = JSON.parse(usuarioSalvo);

        if (!usuario.nome || !usuario.email) {
            localStorage.removeItem('usuario');
            localStorage.removeItem('nomeUsuario');
            window.location.href = 'login.html';
            return;
        }

        $('nomeUsuario').textContent = usuario.nome;
        $('emailUsuario').textContent = usuario.email;
        $('nomeBoasVindas').textContent = usuario.nome;

        carregarTudo();

    } catch (erro) {
        localStorage.removeItem('usuario');
        localStorage.removeItem('nomeUsuario');
        window.location.href = 'login.html';
    }
}
