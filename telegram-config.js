// Configurações do Telegram
module.exports = {
  // Username do grupo que você quer monitorar
  // Substitua pelo username real (sem @)
  GROUP_USERNAME: "teleplay",

  // Número de mensagens para buscar
  MESSAGE_LIMIT: 10,

  // Número de diálogos para listar
  DIALOG_LIMIT: 20,

  // Configurações do cliente
  CLIENT_CONFIG: {
    connectionRetries: 5,
    useWSS: false, // Use WebSocket se necessário
  },

  // Opções de exibição
  DISPLAY_OPTIONS: {
    showMessageId: true,
    showDate: true,
    showSender: true,
    showMessageContent: true,
    showSeparators: true,
  },
};
