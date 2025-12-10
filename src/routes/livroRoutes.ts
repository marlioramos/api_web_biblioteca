import { Router } from 'express';
import { LivroController } from '../controllers/LivroController';

const router = Router();
const livroController = new LivroController();

router.post('/livros', livroController.criar);
router.get('/livros', livroController.listarTodos);
router.get('/livros/:id', livroController.buscarPorId);
router.put('/livros/:id', livroController.atualizar);
router.patch('/livros/:id', livroController.atualizarParcial);
router.delete('/livros/:id', livroController.excluir);

export default router;