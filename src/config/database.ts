import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Livro } from '../entities/Livro';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  database: process.env.DB_NAME || 'biblioteca',
  synchronize: true,
  logging: process.env.NODE_ENV === 'development',
  entities: [Livro],
  subscribers: [],
  migrations: [],
});

export const initializeDatabase = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso!');
  } catch (erro) {
    console.error('❌ Erro ao conectar ao banco de dados:', erro);
    throw erro;
  }
};