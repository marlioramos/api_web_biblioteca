import { Request, Response } from 'express';
import { LivroRepository } from '../repositories/LivroRepository';
import { Livro } from '../entities/Livro';

export class LivroController {
  private livroRepository: LivroRepository;

  constructor() {
    this.livroRepository = new LivroRepository();
  }

  criar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { titulo, autor, isbn, anoPublicacao, disponivel } = req.body;

      if (!titulo || !autor || !isbn || !anoPublicacao) {
        return res.status(400).json({
          erro: 'Campos obrigatórios ausentes',
          detalhes: 'titulo, autor, isbn e anoPublicacao são obrigatórios'
        });
      }

      const livro = new Livro(
        titulo,
        autor,
        isbn.replace(/[-\s]/g, ''),
        anoPublicacao,
        disponivel !== undefined ? disponivel : true
      );

      const errosValidacao = livro.validar();
      if (errosValidacao.length > 0) {
        return res.status(400).json({
          erro: 'Dados inválidos',
          detalhes: errosValidacao
        });
      }

      const isbnExiste = await this.livroRepository.isbnExiste(livro.isbn);
      if (isbnExiste) {
        return res.status(409).json({
          erro: 'ISBN já cadastrado',
          detalhes: 'Já existe um livro com este ISBN no sistema'
        });
      }

      const livroSalvo = await this.livroRepository.criar(livro);

      return res.status(201).json({
        mensagem: 'Livro cadastrado com sucesso',
        livro: livroSalvo
      });

    } catch (erro) {
      console.error('Erro ao criar livro:', erro);
      return res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: 'Não foi possível cadastrar o livro'
      });
    }
  };

  listarTodos = async (req: Request, res: Response): Promise<Response> => {
    try {
      const livros = await this.livroRepository.buscarTodos();
      return res.status(200).json({
        total: livros.length,
        livros
      });
    } catch (erro) {
      console.error('Erro ao listar livros:', erro);
      return res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: 'Não foi possível buscar os livros'
      });
    }
  };

  buscarPorId = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { id } = req.params;
      const livro = await this.livroRepository.buscarPorId(id);

      if (!livro) {
        return res.status(404).json({
          erro: 'Livro não encontrado',
          detalhes: `Nenhum livro encontrado com o ID: ${id}`
        });
      }

      return res.status(200).json(livro);

    } catch (erro) {
      console.error('Erro ao buscar livro:', erro);
      return res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: 'Não foi possível buscar o livro'
      });
    }
  };

  atualizar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { id } = req.params;
      const { titulo, autor, isbn, anoPublicacao, disponivel } = req.body;

      const livroExistente = await this.livroRepository.buscarPorId(id);
      if (!livroExistente) {
        return res.status(404).json({
          erro: 'Livro não encontrado',
          detalhes: `Nenhum livro encontrado com o ID: ${id}`
        });
      }

      if (!titulo || !autor || !isbn || !anoPublicacao) {
        return res.status(400).json({
          erro: 'Campos obrigatórios ausentes',
          detalhes: 'titulo, autor, isbn e anoPublicacao são obrigatórios'
        });
      }

      const livroTemp = new Livro(
        titulo,
        autor,
        isbn.replace(/[-\s]/g, ''),
        anoPublicacao,
        disponivel
      );

      const errosValidacao = livroTemp.validar();
      if (errosValidacao.length > 0) {
        return res.status(400).json({
          erro: 'Dados inválidos',
          detalhes: errosValidacao
        });
      }

      if (isbn !== livroExistente.isbn) {
        const isbnExiste = await this.livroRepository.isbnExiste(livroTemp.isbn, id);
        if (isbnExiste) {
          return res.status(409).json({
            erro: 'ISBN já cadastrado',
            detalhes: 'Já existe outro livro com este ISBN no sistema'
          });
        }
      }

      const livroAtualizado = await this.livroRepository.atualizar(id, {
        titulo: livroTemp.titulo,
        autor: livroTemp.autor,
        isbn: livroTemp.isbn,
        anoPublicacao: livroTemp.anoPublicacao,
        disponivel: livroTemp.disponivel
      });

      return res.status(200).json({
        mensagem: 'Livro atualizado com sucesso',
        livro: livroAtualizado
      });

    } catch (erro) {
      console.error('Erro ao atualizar livro:', erro);
      return res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: 'Não foi possível atualizar o livro'
      });
    }
  };

  atualizarParcial = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { id } = req.params;
      const dadosAtualizacao = req.body;

      const livroExistente = await this.livroRepository.buscarPorId(id);
      if (!livroExistente) {
        return res.status(404).json({
          erro: 'Livro não encontrado',
          detalhes: `Nenhum livro encontrado com o ID: ${id}`
        });
      }

      if (Object.keys(dadosAtualizacao).length === 0) {
        return res.status(400).json({
          erro: 'Nenhum dado para atualizar',
          detalhes: 'É necessário enviar ao menos um campo para atualização'
        });
      }

      if (dadosAtualizacao.isbn) {
        const isbnLimpo = dadosAtualizacao.isbn.replace(/[-\s]/g, '');
        if (isbnLimpo !== livroExistente.isbn) {
          const isbnExiste = await this.livroRepository.isbnExiste(isbnLimpo, id);
          if (isbnExiste) {
            return res.status(409).json({
              erro: 'ISBN já cadastrado',
              detalhes: 'Já existe outro livro com este ISBN no sistema'
            });
          }
        }
        dadosAtualizacao.isbn = isbnLimpo;
      }

      const livroAtualizado = await this.livroRepository.atualizar(id, dadosAtualizacao);

      return res.status(200).json({
        mensagem: 'Livro atualizado com sucesso',
        livro: livroAtualizado
      });

    } catch (erro) {
      console.error('Erro ao atualizar livro:', erro);
      return res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: 'Não foi possível atualizar o livro'
      });
    }
  };

  excluir = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { id } = req.params;

      const livro = await this.livroRepository.buscarPorId(id);
      if (!livro) {
        return res.status(404).json({
          erro: 'Livro não encontrado',
          detalhes: `Nenhum livro encontrado com o ID: ${id}`
        });
      }

      if (!livro.disponivel) {
        return res.status(400).json({
          erro: 'Livro não pode ser excluído',
          detalhes: 'Não é possível excluir um livro que está emprestado'
        });
      }

      const excluido = await this.livroRepository.excluir(id);

      if (!excluido) {
        return res.status(500).json({
          erro: 'Erro ao excluir livro',
          detalhes: 'Não foi possível excluir o livro'
        });
      }

      return res.status(200).json({
        mensagem: 'Livro excluído com sucesso'
      });

    } catch (erro) {
      console.error('Erro ao excluir livro:', erro);
      return res.status(500).json({
        erro: 'Erro interno do servidor',
        detalhes: 'Não foi possível excluir o livro'
      });
    }
  };
}