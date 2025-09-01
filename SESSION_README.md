# Sistema de Session Criptografada

Este sistema permite salvar e recuperar automaticamente a string session do Telegram de forma segura e criptografada.

## Configuração

### 1. Variáveis de Ambiente

Adicione ao seu arquivo `.env`:

```bash
# Configurações obrigatórias do Telegram
API_ID=your_telegram_api_id_here
API_HASH=your_telegram_api_hash_here

# Chave secreta para criptografia (OBRIGATÓRIA)
STRING_SESSION_HASH=your_secret_hash_here

# Configurações do servidor
PORT=3030
```

### 2. Gerar Chave Secreta

Para gerar uma chave secreta segura, você pode usar:

```bash
# No terminal
openssl rand -hex 32

# Ou usar um gerador online de hash
# Recomendado: pelo menos 32 caracteres
```

## Como Funciona

### Primeira Execução

1. O sistema detecta que não existe arquivo de session
2. Solicita login completo (número, código SMS, senha 2FA)
3. Após login bem-sucedido, criptografa e salva a session em `session.txt`

### Execuções Subsequentes

1. O sistema carrega o arquivo `session.txt`
2. Descriptografa usando a chave secreta
3. Conecta automaticamente sem solicitar dados de login
4. Se a session expirar, solicita novo login automaticamente

## Arquivos Gerados

- `session.txt` - Arquivo criptografado contendo a string session
- Este arquivo é automaticamente adicionado ao `.gitignore`

## Segurança

- A session é criptografada usando AES
- A chave secreta nunca é salva no código
- O arquivo de session é ignorado pelo Git
- Se a chave secreta for perdida, será necessário fazer novo login

## Tratamento de Erros

- Se a session expirar, o sistema detecta automaticamente
- Solicita novo login e salva nova session
- Logs detalhados para debugging

## Exemplo de Uso

```bash
# Primeira vez - configurar .env e executar
node telegram.js

# Execuções subsequentes - apenas executar
node telegram.js
```

## Troubleshooting

### Erro: "STRING_SESSION_HASH não configurada"

- Verifique se a variável está no arquivo `.env`
- Reinicie o terminal após modificar o `.env`

### Erro: "Erro ao descriptografar session"

- A chave secreta pode ter sido alterada
- Delete o arquivo `session.txt` e faça novo login

### Session sempre expira

- Verifique se o `API_ID` e `API_HASH` estão corretos
- Certifique-se de que a conta não foi banida
