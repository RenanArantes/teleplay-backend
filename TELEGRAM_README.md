# 📱 Guia de Uso do Telegram

Este arquivo explica como usar o cliente Telegram integrado ao projeto.

## 🚀 Como usar

### 1. Configuração inicial

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp env.example .env
# Edite o .env com suas credenciais do Telegram
```

### 2. Executar o cliente

```bash
node telegram.js
```

## ⚙️ Configuração

### Arquivo `.env`

```env
API_ID=seu_api_id_aqui
API_HASH=seu_api_hash_aqui
PORT=3030
```

### Arquivo `telegram-config.js`

```javascript
module.exports = {
  GROUP_USERNAME: "nome_do_grupo", // Sem @
  MESSAGE_LIMIT: 10,
  DIALOG_LIMIT: 20,
  // ... outras configurações
};
```

## 🔑 Como obter API_ID e API_HASH

1. Acesse: https://my.telegram.org/app
2. Faça login com seu número de telefone
3. Crie um novo aplicativo
4. Copie o `api_id` e `api_hash`

## 📱 Funcionalidades

### ✅ O que funciona:

- Login automático com sessão salva
- Listagem de diálogos disponíveis
- Busca de mensagens em grupos
- Tratamento de erros
- Configuração flexível

### ⚠️ Limitações:

- Usuário deve ser membro do grupo
- Alguns grupos podem ter restrições
- Rate limiting do Telegram

## 🛠️ Solução de problemas

### Erro: "USERNAME_INVALID"

- Verifique se o username está correto (sem @)
- Certifique-se de que você é membro do grupo
- Tente usar o ID numérico em vez do username

### Erro: "PHONE_NUMBER_BANNED"

- Seu número pode estar banido
- Use um número diferente ou contate o suporte

### Erro: "SESSION_REVOKED"

- Delete o arquivo de sessão
- Faça login novamente

## 📝 Exemplo de uso

```bash
# Executar
node telegram.js

# O script irá:
# 1. Conectar ao Telegram
# 2. Listar diálogos disponíveis
# 3. Buscar mensagens do grupo configurado
# 4. Exibir as mensagens encontradas
```

## 🔒 Segurança

- **NUNCA** compartilhe seu `API_HASH`
- **NUNCA** commite o arquivo `.env`
- Mantenha sua sessão segura
- Use apenas em ambientes confiáveis

## 📚 Recursos adicionais

- [Documentação oficial do Telegram](https://core.telegram.org/)
- [GramJS (biblioteca usada)](https://gram.js.org/)
- [Exemplos de uso](https://github.com/gram-js/gramjs)
