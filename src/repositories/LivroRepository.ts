import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Livro } from '../entities/Livro';

export class LivroRepository {
  private repository: Repository<Livro>;

  constructor() {
    this.repository = AppDataSource.getRepository(Livro);
  }

  async criar(livro: Livro): Promise<Livro> {
    const novoLivro = this.repository.create(livro);
    return await this.repository.save(novoLivro);
  }

  async buscarTodos(): Promise<Livro[]> {
    return await this.repository.find({
      order: { titulo: 'ASC' }
    });
  }

  async buscarPorId(id: string): Promise<Livro | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async buscarPorIsbn(isbn: string): Promise<Livro | null> {
    return await this.repository.findOne({ where: { isbn } });
  }

  async atualizar(id: string, dadosAtualizados: Partial<Livro>): Promise<Livro | null> {
    const livro = await this.buscarPorId(id);
    if (!livro) return null;
    
    Object.assign(livro, dadosAtualizados);
    return await this.repository.save(livro);
  }

  async excluir(id: string): Promise<boolean> {
    const resultado = await this.repository.delete(id);
    return resultado.affected !== null && resultado.affected > 0;
  }

  async buscarDisponiveis(): Promise<Livro[]> {
    return await this.repository.find({
      where: { disponivel: true },
      order: { titulo: 'ASC' }
    });
  }

  async buscarPorAutor(autor: string): Promise<Livro[]> {
    return await this.repository
      .createQueryBuilder('livro')
      .where('LOWER(livro.autor) LIKE LOWER(:autor)', { autor: `%${autor}%` })
      .orderBy('livro.titulo', 'ASC')
      .getMany();
  }

  async isbnExiste(isbn: string, excluirId?: string): Promise<boolean> {
    const query = this.repository
      .createQueryBuilder('livro')
      .where('livro.isbn = :isbn', { isbn });

    if (excluirId) {
      query.andWhere('livro.id != :id', { id: excluirId });
    }

    const count = await query.getCount();
    return count > 0;
  }
}