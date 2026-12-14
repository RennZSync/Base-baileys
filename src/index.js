import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@rennzsync/baileys';
import { Boom } from '@hapi/boom';
import logger from './utils/logger.js';
import config from './config/index.js';
import { registerCommand } from './commands/index.js';
import handleMessage from './handlers/messageHandler.js';
import { pingCommand } from './commands/general/ping.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sessionsDir = path.resolve(__dirname, '../sessions');

// Ensure sessions directory exists
if (!fs.existsSync(sessionsDir)) {
  fs.mkdirSync(sessionsDir, { recursive: true });
  logger.info('Sessions directory created');
}

async function initializeBot() {
  try {
    logger.info('🚀 Initializing Baileys bot...');

    // Load auth state
    const { state, saveCreds } = await useMultiFileAuthState(sessionsDir);

    // Create socket connection
    const socket = makeWASocket({
      auth: state,
      logger: logger,
      printQRInTerminal: true,
      syncFullHistory: false,
      markOnlineOnConnect: true
    });

    // Register commands
    logger.info('📝 Registering commands...');
    registerCommand('ping', pingCommand.handler, pingCommand);

    // Handle connection updates
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        logger.info('QR Code generated, scan with your WhatsApp');
      }

      if (connection === 'connecting') {
        logger.info('🔄 Connecting...');
      } else if (connection === 'open') {
        logger.info('✅ Bot connected successfully!');
        logger.info(`Bot Name: ${config.bot.name}`);
        logger.info(`Prefix: ${config.bot.prefix}`);
      } else if (connection === 'close') {
        const shouldReconnect =
          (lastDisconnect?.error instanceof Boom
            ? lastDisconnect.error.output.statusCode
            : lastDisconnect?.error) !== DisconnectReason.loggedOut;

        logger.warn(`❌ Connection closed. Reconnecting: ${shouldReconnect}`);

        if (shouldReconnect) {
          setTimeout(() => initializeBot(), 3000);
        }
      }
    });

    // Save credentials when updated
    socket.ev.on('creds.update', saveCreds);

    // Handle incoming messages
    socket.ev.on('messages.upsert', async ({ messages }) => {
      for (const message of messages) {
        if (!message.key.fromMe) {
          await handleMessage(message, socket);
        }
      }
    });

    // Handle errors
    socket.ev.on('error', (error) => {
      logger.error(`Socket error: ${error.message}`);
    });

    logger.info('✨ Bot initialized successfully!');
  } catch (error) {
    logger.error(`Failed to initialize bot: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

// Start the bot
initializeBot().catch((error) => {
  logger.error(`Fatal error: ${error.message}`);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('🛑 Shutting down gracefully...');
  process.exit(0);
});
