import 'dotenv/config';
import app from './app';
import { initializeDatabase } from './config/database';

const PORT = process.env.PORT || 3000;

const startServer = async (): Promise<void> => {
  try {
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📚 Acesse: http://localhost:${PORT}`);
      console.log(`📖 API disponível em: http://localhost:${PORT}/api/livros`);
    });
  } catch (erro) {
    console.error('❌ Erro ao iniciar o servidor:', erro);
    process.exit(1);
  }
};

startServer();

process.on('unhandledRejection', (reason: Error) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});