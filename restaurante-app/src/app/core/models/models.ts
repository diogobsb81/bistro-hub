export interface LoginRequest { email: string; senha: string; }
export interface LoginResponse { token: string; tipo: string; nome: string; perfil: string; }

export interface MesaResponse {
  id: number; numero: number; capacidade: number;
  status: 'LIVRE' | 'OCUPADA' | 'RESERVADA' | 'FECHANDO';
  ativo: boolean;
  comandaAtiva?: ComandaResponse;
}

export interface ComandaResponse {
  id: number; mesaId: number; mesaNumero: number;
  garcomNome?: string; nomeCliente?: string;
  status: 'ABERTA' | 'FECHANDO' | 'FECHADA' | 'CANCELADA';
  observacao?: string; total: number;
  aberturaEm?: string; fechamentoEm?: string;
  itens: ItemComandaResponse[];
}

export interface ItemComandaResponse {
  id: number; produtoId: number; produtoNome: string;
  quantidade: number; precoUnitario: number; subtotal: number;
  status: 'PENDENTE' | 'EM_PREPARO' | 'PRONTO' | 'ENTREGUE' | 'CANCELADO';
  observacao?: string; criadoEm: string;
}

export interface ItemCozinhaResponse {
  id: number; comandaId: number; mesaNumero: number;
  produtoNome: string; quantidade: number;
  status: 'PENDENTE' | 'EM_PREPARO' | 'PRONTO' | 'ENTREGUE' | 'CANCELADO';
  observacao?: string; criadoEm: string; enviadoCozinhaEm?: string;
}

export interface OpcaoItemDTO { id: number; nome: string; precoAdicional: number; }
export interface OpcaoGrupoDTO { id: number; nome: string; obrigatorio: boolean; multiplo: boolean; itens: OpcaoItemDTO[]; }

export interface ProdutoResponse {
  id: number; nome: string; descricao?: string; preco: number;
  categoriaId: number; categoriaNome: string;
  disponivel: boolean; imagemUrl?: string; tempoPreparoMin?: number;
  controlaEstoque: boolean; quantidadeEstoque: number;
  opcaoGrupos: OpcaoGrupoDTO[];
}

export interface CategoriaResponse { id: number; nome: string; descricao?: string; ativo: boolean; }

export interface IngredienteResponse {
  id: number; nome: string; unidadeMedida: string;
  estoqueAtual: number; estoqueMinimo: number; estoqueAlerta: number;
  estaBaixo: boolean; estaCritico: boolean;
}

export interface AlertaEstoqueResponse {
  id: number; ingredienteId: number; ingredienteNome: string;
  estoqueAtual: number; estoqueAlerta: number; criadoEm: string; resolvido: boolean;
}

export interface AdicionarItemRequest { produtoId: number; quantidade: number; observacao?: string; }
export interface AtualizarStatusItemRequest { status: string; }
export interface EntradaEstoqueRequest { ingredienteId: number; quantidade: number; observacao?: string; }

export interface UsuarioResponse {
  id: number; nome: string; email: string;
  perfil: 'ADMIN' | 'GERENTE' | 'GARCOM' | 'COZINHA' | 'CAIXA';
  ativo: boolean; criadoEm: string;
}

export interface PagamentoResponse {
  id: number; comandaId: number;
  metodo: 'DINHEIRO' | 'CARTAO_CREDITO' | 'CARTAO_DEBITO' | 'PIX';
  valor: number; troco: number; criadoEm: string;
}

export interface RelatorioResponse {
  faturamentoTotal: number; totalComandas: number;
  totalItensVendidos: number; ticketMedio: number;
  produtosMaisVendidos: { nome: string; quantidade: number; total: number }[];
  faturamentoPorDia: { data: string; total: number; comandas: number }[];
}
