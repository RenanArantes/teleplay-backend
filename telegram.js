require("dotenv").config();

const { TelegramClient } = require("telegram");
const { StringSession } = require("telegram/sessions");
const input = require("input");
const config = require("./telegram-config");
const fs = require("fs");
const path = require("path");
const CryptoJS = require("crypto-js");

// Configurações de criptografia
const SESSION_FILE = path.join(__dirname, "session.txt");
const SECRET_KEY = process.env.STRING_SESSION_HASH;

// Função para criptografar a string session
function encryptSession(sessionString) {
  if (!SECRET_KEY) {
    throw new Error("STRING_SESSION_HASH não configurada no .env");
  }
  return CryptoJS.AES.encrypt(sessionString, SECRET_KEY).toString();
}

// Função para descriptografar a string session
function decryptSession(encryptedSession) {
  if (!SECRET_KEY) {
    throw new Error("STRING_SESSION_HASH não configurada no .env");
  }
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedSession, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error("Erro ao descriptografar session:", error.message);
    return null;
  }
}

// Função para salvar a session criptografada
function saveSession(sessionString) {
  try {
    const encryptedSession = encryptSession(sessionString);
    fs.writeFileSync(SESSION_FILE, encryptedSession);
    console.log("✅ Session salva e criptografada com sucesso!");
    return true;
  } catch (error) {
    console.error("❌ Erro ao salvar session:", error.message);
    return false;
  }
}

// Função para carregar a session criptografada
function loadSession() {
  try {
    if (!fs.existsSync(SESSION_FILE)) {
      console.log("📝 Arquivo de session não encontrado. Será criado um novo.");
      return null;
    }

    const encryptedSession = fs.readFileSync(SESSION_FILE, "utf8");
    const decryptedSession = decryptSession(encryptedSession);

    if (decryptedSession) {
      console.log("✅ Session carregada e descriptografada com sucesso!");
      return decryptedSession;
    } else {
      console.log("⚠️ Erro ao descriptografar session. Será criada uma nova.");
      return null;
    }
  } catch (error) {
    console.error("❌ Erro ao carregar session:", error.message);
    return null;
  }
}

async function downloadDocument(client, message) {
  try {
    if (!message.media || !message.media.document) {
      console.log("📄 Mensagem não contém documento");
      return null;
    }

    const document = message.media.document;
    console.log("📄 Documento encontrado:");
    console.log(`   📁 Nome: ${document.attributes?.find((attr) => attr.className === "DocumentAttributeFilename")?.fileName || "Sem nome"}`);
    console.log(`   📊 Tamanho: ${(document.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Tipo: ${document.mimeType}`);
    console.log(`   🆔 ID: ${document.id}`);

    // Verificar se é um vídeo pelos atributos
    const isVideo = document.attributes?.some((attr) => attr.className === "DocumentAttributeVideo");
    const isPhoto = document.attributes?.some((attr) => attr.className === "DocumentAttributeImage");

    console.log(`   🎥 É vídeo: ${isVideo}`);
    console.log(`   🖼️ É foto: ${isPhoto}`);

    // Criar pasta de downloads se não existir
    const outputDir = path.join(__dirname, "downloads");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log("📁 Pasta 'downloads' criada");
    }

    // Determinar extensão baseada no tipo de conteúdo
    let extension = "";
    let prefix = "document";

    if (isVideo) {
      extension = ".mp4";
      prefix = "video";
      console.log("🎥 Detectado como vídeo - aplicando extensão .mp4");
    } else if (isPhoto) {
      extension = ".jpg";
      prefix = "photo";
      console.log("🖼️ Detectado como foto - aplicando extensão .jpg");
    } else if (document.mimeType) {
      // Tentar usar MIME type para determinar extensão
      const mimeToExt = {
        "video/mp4": ".mp4",
        "video/avi": ".avi",
        "video/mov": ".mov",
        "video/mkv": ".mkv",
        "video/webm": ".webm",
        "video/3gp": ".3gp",
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
        "application/pdf": ".pdf",
        "application/msword": ".doc",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
        "application/vnd.ms-excel": ".xls",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
      };

      extension = mimeToExt[document.mimeType] || "";
      if (extension) {
        console.log(`📁 Extensão baseada no MIME type: ${extension}`);
      }
    }

    // Se ainda não temos extensão, tentar extrair do nome original
    if (!extension && document.attributes) {
      const filenameAttr = document.attributes.find((attr) => attr.className === "DocumentAttributeFilename");
      if (filenameAttr && filenameAttr.fileName) {
        const match = filenameAttr.fileName.match(/\.([a-zA-Z0-9]+)$/);
        if (match) {
          extension = "." + match[1].toLowerCase();
          console.log(`📁 Extensão extraída do nome original: ${extension}`);
        }
      }
    }

    // Obter nome do arquivo com extensão
    const fileName = `${prefix}_${document.id}_${Date.now()}${extension}`;
    const filePath = path.join(outputDir, fileName);

    console.log(` Baixando e salvando ${prefix}...`);
    console.log(`📁 Nome do arquivo: ${fileName}`);

    // Baixar e salvar diretamente em arquivo
    await client.downloadMedia(message.media, {
      dcId: document.dcId,
      outputFile: filePath,
    });

    console.log(`✅ ${prefix.charAt(0).toUpperCase() + prefix.slice(1)} salvo em: ${filePath}`);

    return {
      type: prefix,
      fileName: fileName,
      filePath: filePath,
      mimeType: document.mimeType,
      size: document.size,
      id: document.id,
    };
  } catch (error) {
    console.error("❌ Erro ao baixar documento:", error.message);
    return null;
  }
}

// Função getFileExtension removida - agora a detecção é feita diretamente em downloadDocument

// Função para processar diferentes tipos de mídia
async function processMedia(client, message) {
  try {
    if (!message.media) {
      return null;
    }

    const mediaType = message.media.className;
    console.log(`📱 Tipo de mídia: ${mediaType}`);

    switch (mediaType) {
      case "MessageMediaDocument":
        return await downloadDocument(client, message);

      case "MessageMediaPhoto":
        console.log("🖼️ Foto encontrada");
        const photo = await client.downloadMedia(message.media);
        if (photo) {
          // Salvar foto em arquivo
          const outputDir = path.join(__dirname, "downloads");
          if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
          }

          const fileName = `photo_${message.id}_${Date.now()}.jpg`;
          const filePath = path.join(outputDir, fileName);
          fs.writeFileSync(filePath, photo);

          console.log(`✅ Foto salva em: ${filePath}`);

          return {
            type: "photo",
            fileName: fileName,
            filePath: filePath,
            mimeType: "image/jpeg",
            size: photo.length,
          };
        }
        break;

      case "MessageMediaVideo":
        console.log("🎥 Vídeo encontrado");
        const video = await client.downloadMedia(message.media);
        if (video) {
          // Salvar vídeo em arquivo
          const outputDir = path.join(__dirname, "downloads");
          if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
          }

          // Extensão fixa para vídeos
          const fileName = `video_${message.id}_${Date.now()}.mp4`;
          const filePath = path.join(outputDir, fileName);
          fs.writeFileSync(filePath, video);

          console.log(`✅ Vídeo salvo em: ${filePath}`);
          console.log(`�� Tipo detectado: ${mimeType || "desconhecido"}`);

          return {
            type: "video",
            fileName: fileName,
            filePath: filePath,
            mimeType: "video/mp4",
            size: video.length,
          };
        }
        break;

      default:
        console.log(`⚠️ Tipo de mídia não suportado: ${mediaType}`);
        return null;
    }
  } catch (error) {
    console.error("❌ Erro ao processar mídia:", error.message);
    return null;
  }
}

// Carregar session existente ou criar nova
const savedSession = loadSession();
const stringSession = new StringSession(savedSession || "");
const apiId = Number(process.env.API_ID);
const apiHash = process.env.API_HASH;

(async () => {
  const client = new TelegramClient(stringSession, apiId, apiHash, config.CLIENT_CONFIG);

  // Se não tem session válida, fazer login
  if (!savedSession) {
    console.log("🔐 Fazendo login pela primeira vez...");
    await client.start({
      phoneNumber: async () => await input.text("Digite seu número: "),
      password: async () => await input.text("Senha 2FA (se tiver): "),
      phoneCode: async () => await input.text("Código recebido: "),
      onError: (err) => console.log(err),
    });

    console.log("Logado com sucesso!");

    // Salvar a nova session criptografada
    const newSessionString = client.session.save();
    console.log("Session:", newSessionString);
    saveSession(newSessionString);
  } else {
    console.log("🔓 Conectando com session existente...");
    try {
      await client.connect();
      console.log("✅ Conectado com session existente!");
    } catch (error) {
      console.error("❌ Erro ao conectar com session existente:", error.message);
      console.log("🔄 Fazendo novo login...");

      // Se falhar, fazer login novamente
      await client.start({
        phoneNumber: async () => await input.text("Digite seu número: "),
        password: async () => await input.text("Senha 2FA (se tiver): "),
        phoneCode: async () => await input.text("Código recebido: "),
        onError: (err) => console.log(err),
      });

      // Salvar a nova session
      const newSessionString = client.session.save();
      console.log("Session:", newSessionString);
      saveSession(newSessionString);
    }
  }

  // Listar diálogos disponíveis
  try {
    console.log("\n📋 Listando diálogos disponíveis...");
    const dialogs = await client.getDialogs({ limit: undefined });

    console.log(`\n💬 Diálogos encontrados: ${dialogs.length}`);
    console.log("=".repeat(60));

    for (let dialog of dialogs) {
      const entity = dialog.entity;
      if (entity) {
        const name = entity.title || entity.firstName || entity.username || "Desconhecido";
        const type = entity.className || "Desconhecido";

        // console.log(`📱 ${name} (${type})`);
        if (name === config.GROUP_USERNAME) {
          console.log("🔍 Encontrado grupo: " + name);

          // console.log("Entity:");
          // console.log(entity);
        }
      }
    }
  } catch (error) {
    console.error("❌ Erro ao listar diálogos:", error.message);
  }

  // Pegando mensagens de um grupo
  // Usar configuração do arquivo
  const groupUsername = config.GROUP_USERNAME;

  try {
    console.log(`\n🔍 Buscando mensagens do grupo: ${groupUsername}`);

    const messages = await client.getMessages(groupUsername, {
      limit: undefined,
    });

    console.log(`\n📱 Mensagens encontradas: ${messages.length}`);
    console.log("=".repeat(50));

    for (let [index, msg] of messages.entries()) {
      console.log(`\n ID: ${msg.id}`);
      console.log(`📅 Data: ${msg.date}`);
      console.log(` De: ${msg.senderId || "Sistema"}`);
      console.log(`💬 Mensagem: ${msg.message}`);

      // Processar mídia se existir
      if (msg.media) {
        console.log("📱 Processando mídia...");
        const mediaInfo = await processMedia(client, msg); // Passar 'msg' como parâmetro

        if (mediaInfo) {
          const sizeMB = (mediaInfo.size / 1024 / 1024).toFixed(2);
          console.log(`📊 Mídia processada: ${mediaInfo.type} (${sizeMB} MB)`);
          console.log(`📁 Arquivo salvo: ${mediaInfo.fileName}`);
        }
      }

      if (msg.id === 8940) {
        console.log("Mensagem completa: ");
        console.log(msg);
      }

      console.log("-".repeat(30));
    }
  } catch (error) {
    console.error("❌ Erro ao buscar mensagens:", error.message);
    console.log("\n💡 Dicas:");
    console.log("1. Verifique se o username do grupo está correto");
    console.log("2. Certifique-se de que você é membro do grupo");
    console.log("3. O username deve ser sem o símbolo @");
    console.log("4. Tente usar o ID numérico do grupo em vez do username");
  }
})();
