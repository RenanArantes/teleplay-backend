# Teleplay Backend

Um aplicativo Express simples com Axios para fazer requisições HTTP.

## 🚀 Funcionalidades

- Servidor Express básico
- Integração com Axios para requisições HTTP
- Rotas de exemplo demonstrando o uso do Axios
- Middleware de logging e tratamento de erros
- Health check endpoint

## 📋 Pré-requisitos

- Node.js (versão 14 ou superior)
- npm ou yarn
- Conta no Telegram com API_ID e API_HASH

## 🛠️ Instalação

1. Clone o repositório:

```bash
git clone <url-do-repositorio>
cd teleplay-backend
```

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:

```bash
cp env.example .env
# Edite o arquivo .env com suas credenciais do Telegram
```

## 🚀 Como executar

### Modo de desenvolvimento (com auto-reload):

```bash
npm run dev
```

### Modo de produção:

```bash
npm start
```

O servidor estará rodando em `http://localhost:3030`

## 📡 Endpoints disponíveis

### GET `/`

- **Descrição**: Rota principal
- **Resposta**: Mensagem de boas-vindas e status do servidor

### GET `/health`

- **Descrição**: Health check do servidor
- **Resposta**: Status de saúde, uptime e timestamp

### GET `/api/external`

- **Descrição**: Exemplo de uso do Axios para fazer requisição externa
- **Resposta**: Dados obtidos de uma API externa (JSONPlaceholder)

### POST `/api/test-axios`

- **Descrição**: Testa o Axios com uma URL fornecida no body
- **Body**: `{ "url": "https://exemplo.com" }`
- **Resposta**: Resultado da requisição para a URL fornecida

## 🧪 Testando a API

### Teste básico:

```bash
curl http://localhost:3030
```

### Teste do health check:

```bash
curl http://localhost:3030/health
```

### Teste da rota externa:

```bash
curl http://localhost:3030/api/external
```

### Teste do Axios com URL personalizada:

```bash
curl -X POST http://localhost:3030/api/test-axios \
  -H "Content-Type: application/json" \
  -d '{"url": "https://jsonplaceholder.typicode.com/users/1"}'
```

## 📁 Estrutura do projeto

```
teleplay-backend/
├── package.json          # Dependências e scripts
├── server.js            # Servidor Express principal
├── .gitignore          # Arquivos ignorados pelo Git
└── README.md           # Este arquivo
```

## 🔧 Tecnologias utilizadas

- **Express.js**: Framework web para Node.js
- **Axios**: Cliente HTTP para fazer requisições
- **Telegram**: Cliente oficial do Telegram para Node.js
- **dotenv**: Gerenciamento de variáveis de ambiente
- **Node.js**: Runtime JavaScript

## 📝 Scripts disponíveis

- `npm start`: Inicia o servidor em modo produção
- `npm run dev`: Inicia o servidor em modo desenvolvimento com nodemon

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.
