import express, { Application, Request, Response, NextFunction } from 'express';
import livroRoutes from './routes/livroRoutes';

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.middlewares();
    this.routes();
    this.errorHandler();
  }

  private middlewares(): void {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    this.app.use((req: Request, res: Response, next: NextFunction) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
      next();
    });
  }

  private routes(): void {
    this.app.get('/', (req: Request, res: Response) => {
      res.json({
        mensagem: 'API de Gerenciamento de Biblioteca',
        versao: '1.0.0',
        endpoints: {
          livros: '/api/livros'
        }
      });
    });

    this.app.use('/api', livroRoutes);

    this.app.use((req: Request, res: Response) => {
      res.status(404).json({
        erro: 'Endpoint não encontrado',
        detalhes: `A rota ${req.method} ${req.path} não existe`
      });
    });
  }

  private errorHandler(): void {
    this.app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
      console.error('Erro não tratado:', err);
      res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    });
  }
}

export default new App().app;