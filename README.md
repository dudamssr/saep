
# PetCare — Sistema de Gerenciamento Veterinário

## 1. Sobre o projeto

O **PetCare** é um sistema de gerenciamento veterinário desenvolvido com o objetivo de organizar e facilitar o controle das informações de uma clínica veterinária.

A aplicação permite cadastrar e consultar tutores, registrar seus animais de estimação e gerenciar agendamentos de consultas, reunindo essas informações em um único ambiente.

O projeto foi desenvolvido como parte das atividades do **SAEP**, no curso Técnico em Desenvolvimento de Sistemas.

## 2. Funcionalidades

- **Autenticação de usuários:** cadastro e login no sistema.
- **Gerenciamento de tutores:** cadastro, consulta, busca e atualização dos dados dos tutores.
- **Gerenciamento de pets:** cadastro e consulta dos animais, com associação ao respectivo tutor.
- **Gerenciamento de agendamentos:** criação, consulta, atualização de data e acompanhamento dos atendimentos.
- **Dashboard:** visualização de indicadores, como quantidade de tutores, pets e agendamentos.
- **Encerramento de sessão:** opção para sair do sistema.

## 3. Tecnologias utilizadas

### Backend
- Node.js
- Express.js
- Prisma ORM
- MySQL
- JavaScript
- bcrypt

### Frontend
- HTML
- CSS
- JavaScript
- Font Awesome

### Ferramentas
- Visual Studio Code
- Git e GitHub
- Insomnia

## 4. Estrutura do projeto

```text
saep/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── routes/
│   │   └── ...
│   │
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── style.css
│   ├── login.css
│   ├── script.js
│   └── login.js
│
└── documentação/
```

## 5. Pré-requisitos

Antes de executar o projeto, é necessário ter instalado:

- Node.js
- npm
- MySQL
- Git

## 6. Como executar o projeto

### 6.1. Clonar o repositório

```bash
git clone https://github.com/dudamssr/saep.git
```

Acesse a pasta:

```bash
cd saep
```

### 6.2. Configurar o banco de dados

Crie um banco de dados MySQL para o projeto.

Exemplo:

```sql
CREATE DATABASE petcare;
```

Configure a variável `DATABASE_URL` no arquivo `.env` do backend conforme os dados da sua instalação do MySQL.

Exemplo:

```env
PORT=3000
DATABASE_URL="mysql://root@localhost:3306/gerenciamento_tarefas"
CPF_SECRET=SAEP_VET_2026_8f4c2a9d7e1b6c3f0a5d8e2b9c4f7a1d
```

Substitua `SUA_SENHA` pela senha configurada no seu MySQL.

### 6.3. Instalar as dependências do backend

Entre na pasta:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

### 6.4. Configurar o Prisma

Execute os comandos necessários para gerar o Prisma Client e aplicar as migrations existentes:

```bash
npx prisma generate
npx prisma migrate dev
```

### 6.5. Iniciar o servidor

Execute:

```bash
node server.js
```

O backend ficará disponível em:

```text
http://localhost:3000
```

### 6.6. Executar o frontend

Abra a pasta `frontend` no Visual Studio Code e execute o arquivo `login.html` utilizando a extensão Live Server.

O sistema deverá abrir no navegador e permitir o acesso à tela de login.

## 7. Comunicação entre frontend e backend

O frontend realiza requisições HTTP para o backend, que processa as operações e realiza a comunicação com o banco de dados por meio do Prisma ORM.

A API utiliza rotas organizadas por recurso:

| Recurso | Rota |
|---|---|
| Usuários | `/usuario` |
| Tutores | `/tutor` |
| Pets | `/pet` |
| Agendamentos | `/agendamento` |

## 8. Banco de dados

O banco de dados MySQL armazena as informações utilizadas pelo sistema, incluindo:

- Usuários cadastrados;
- Tutores;
- Animais de estimação;
- Agendamentos de consultas.

O relacionamento entre essas informações permite associar os pets aos seus tutores e os agendamentos aos respectivos animais.
