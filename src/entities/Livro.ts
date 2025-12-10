import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('livros')
export class Livro {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200, nullable: false })
  titulo!: string;

  @Column({ type: 'varchar', length: 150, nullable: false })
  autor!: string;

  @Column({ type: 'varchar', length: 13, unique: true, nullable: false })
  isbn!: string;

  @Column({ type: 'integer', nullable: false })
  anoPublicacao!: number;

  @Column({ type: 'boolean', default: true })
  disponivel!: boolean;

  constructor(
    titulo?: string,
    autor?: string,
    isbn?: string,
    anoPublicacao?: number,
    disponivel?: boolean
  ) {
    if (titulo) this.titulo = titulo;
    if (autor) this.autor = autor;
    if (isbn) this.isbn = isbn;
    if (anoPublicacao) this.anoPublicacao = anoPublicacao;
    if (disponivel !== undefined) this.disponivel = disponivel;
  }

  validar(): string[] {
    const erros: string[] = [];

    if (!this.titulo || this.titulo.trim().length === 0) {
      erros.push('Título é obrigatório');
    }

    if (!this.autor || this.autor.trim().length === 0) {
      erros.push('Autor é obrigatório');
    }

    if (!this.isbn || !this.validarISBN(this.isbn)) {
      erros.push('ISBN inválido (deve ter 10 ou 13 dígitos)');
    }

    if (!this.anoPublicacao || this.anoPublicacao < 1000 || this.anoPublicacao > new Date().getFullYear()) {
      erros.push('Ano de publicação inválido');
    }

    return erros;
  }

  private validarISBN(isbn: string): boolean {
    const isbnLimpo = isbn.replace(/[-\s]/g, '');
    return isbnLimpo.length === 10 || isbnLimpo.length === 13;
  }

  obterResumo(): string {
    return `${this.titulo} - ${this.autor} (${this.anoPublicacao})`;
  }
}