const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3030;

// Middleware para parsing JSON
app.use(express.json());

// Middleware para logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Rota principal
app.get("/", (req, res) => {
  res.json({
    message: "Bem-vindo ao Teleplay Backend!",
    status: "online",
    timestamp: new Date().toISOString(),
  });
});

// Rota de exemplo usando Axios para fazer uma requisição externa
app.get("/api/external", async (req, res) => {
  try {
    // Exemplo de requisição para uma API externa
    const response = await axios.get("https://jsonplaceholder.typicode.com/posts/1");
    res.json({
      message: "Dados obtidos com sucesso via Axios",
      data: response.data,
      status: response.status,
    });
  } catch (error) {
    console.error("Erro na requisição externa:", error.message);
    res.status(500).json({
      error: "Erro ao fazer requisição externa",
      message: error.message,
    });
  }
});

// Rota para testar POST com Axios
app.post("/api/test-axios", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        error: "URL é obrigatória",
      });
    }

    const response = await axios.get(url);
    res.json({
      message: "Requisição realizada com sucesso",
      url: url,
      status: response.status,
      data: response.data,
    });
  } catch (error) {
    console.error("Erro na requisição:", error.message);
    res.status(500).json({
      error: "Erro na requisição",
      message: error.message,
    });
  }
});

// Rota de health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Middleware para rotas não encontradas
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Rota não encontrada",
    path: req.originalUrl,
  });
});

// Middleware para tratamento de erros
app.use((error, req, res, next) => {
  console.error("Erro no servidor:", error);
  res.status(500).json({
    error: "Erro interno do servidor",
    message: error.message,
  });
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📱 Acesse: http://localhost:${PORT}`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
});
