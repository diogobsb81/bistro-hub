import { Injectable, signal, computed } from '@angular/core';

export type Locale = 'pt' | 'en' | 'fr';
export type Currency = 'BRL' | 'EUR';

export interface LocaleConfig {
  code: Locale;
  label: string;
  flag: string;
  currency: Currency;
  currencySymbol: string;
  currencyCode: string;
}

export const LOCALES: LocaleConfig[] = [
  { code: 'pt', label: 'Português', flag: '🇧🇷', currency: 'BRL', currencySymbol: 'R$', currencyCode: 'BRL' },
  { code: 'en', label: 'English',   flag: '🇬🇧', currency: 'EUR', currencySymbol: '€',  currencyCode: 'EUR' },
  { code: 'fr', label: 'Français',  flag: '🇫🇷', currency: 'EUR', currencySymbol: '€',  currencyCode: 'EUR' },
];

const TRANSLATIONS: Record<Locale, Record<string, string>> = {
  pt: {
    // Nav
    'nav.mesas': 'Mesas', 'nav.cozinha': 'Cozinha', 'nav.estoque': 'Estoque',
    'nav.produtos': 'Produtos', 'nav.usuarios': 'Usuários', 'nav.historico': 'Histórico',
    'nav.relatorios': 'Relatórios', 'nav.sair': 'Sair',
    // Mesas
    'mesas.titulo': '🪑 Mesas', 'mesas.editar': 'Clique no ✏️ para editar a mesa',
    'mesas.livre': 'Livre', 'mesas.ocupada': 'Ocupada', 'mesas.reservada': 'Reservada',
    'mesas.limpeza': 'Limpeza', 'mesas.fechando': 'Fechando', 'mesas.inativa': 'Inativa',
    'mesas.lugares': 'lugares', 'mesas.itens': 'item(s)', 'mesas.mais_itens': 'mais',
    // Comanda
    'comanda.abrir': 'Abrir Comanda', 'comanda.fechar': 'Fechar Comanda',
    'comanda.nenhuma': 'Nenhuma comanda aberta', 'comanda.adicionar': 'Adicionar Item',
    'comanda.itens': 'Itens da Comanda', 'comanda.total': 'Total',
    'comanda.produto': 'Produto', 'comanda.quantidade': 'Quantidade',
    'comanda.observacao': 'Observação', 'comanda.cliente': 'Nome do cliente (opcional)',
    'comanda.garcom': 'Garçom', 'comanda.fatura': '🧾 Fatura',
    'comanda.pagamento': 'Registrar Pagamento', 'comanda.cancelar': 'Cancelar', 'comanda.cancelar_item': 'Remover item',
    'comanda.abrir.btn': 'Abrir', 'comanda.voltar': 'Voltar',
    'comanda.sem.itens': 'Nenhum item',
    // Status itens
    'status.pendente': 'Pendente', 'status.em_preparo': 'Em Preparo',
    'status.pronto': 'Pronto', 'status.entregue': 'Entregue', 'status.cancelado': 'Cancelado',
    // Pagamento
    'pagamento.titulo': 'Registrar Pagamento', 'pagamento.metodo': 'Método de Pagamento',
    'pagamento.dinheiro': '💵 Dinheiro', 'pagamento.credito': '💳 Cartão de Crédito',
    'pagamento.debito': '💳 Cartão de Débito', 'pagamento.pix': '📱 PIX',
    'pagamento.recebido': 'Valor recebido', 'pagamento.troco': 'Troco',
    'pagamento.confirmar': 'Confirmar Pagamento',
    // Cozinha
    'cozinha.titulo': '🍳 Cozinha', 'cozinha.pendentes': 'Pendentes',
    'cozinha.em_preparo': 'Em Preparo', 'cozinha.prontos': 'Prontos',
    'cozinha.nenhum': 'Nenhum pedido', 'cozinha.nenhum_preparo': 'Nenhum item em preparo',
    'cozinha.nenhum_pronto': 'Nenhum item pronto', 'cozinha.mesa': 'Mesa',
    // Produtos
    'produto.estoque': 'Estoque disponível', 'produto.controla': 'Controlar estoque',
    'produto.sem_estoque': 'Esgotado', 'produto.ultimas': 'Últimas',
    // Geral
    'geral.salvar': 'Salvar', 'geral.cancelar': 'Cancelar', 'geral.fechar': 'Fechar', 'geral.confirmar': 'Confirmar',
    'geral.erro': 'Erro', 'geral.sucesso': 'Sucesso', 'geral.carregando': 'Carregando...',
  },
  en: {
    'nav.mesas': 'Tables', 'nav.cozinha': 'Kitchen', 'nav.estoque': 'Stock',
    'nav.produtos': 'Products', 'nav.usuarios': 'Users', 'nav.historico': 'History',
    'nav.relatorios': 'Reports', 'nav.sair': 'Logout',
    'mesas.titulo': '🪑 Tables', 'mesas.editar': 'Click ✏️ to edit table',
    'mesas.livre': 'Free', 'mesas.ocupada': 'Occupied', 'mesas.reservada': 'Reserved',
    'mesas.limpeza': 'Cleaning', 'mesas.fechando': 'Closing', 'mesas.inativa': 'Inactive',
    'mesas.lugares': 'seats', 'mesas.itens': 'item(s)', 'mesas.mais_itens': 'more',
    'comanda.abrir': 'Open Order', 'comanda.fechar': 'Close Order',
    'comanda.nenhuma': 'No open order', 'comanda.adicionar': 'Add Item',
    'comanda.itens': 'Order Items', 'comanda.total': 'Total',
    'comanda.produto': 'Product', 'comanda.quantidade': 'Quantity',
    'comanda.observacao': 'Notes', 'comanda.cliente': 'Customer name (optional)',
    'comanda.garcom': 'Waiter', 'comanda.fatura': '🧾 Invoice',
    'comanda.pagamento': 'Register Payment', 'comanda.cancelar': 'Cancel', 'comanda.cancelar_item': 'Remove item',
    'comanda.abrir.btn': 'Open', 'comanda.voltar': 'Back',
    'comanda.sem.itens': 'No items',
    'status.pendente': 'Pending', 'status.em_preparo': 'Preparing',
    'status.pronto': 'Ready', 'status.entregue': 'Delivered', 'status.cancelado': 'Cancelled',
    'pagamento.titulo': 'Register Payment', 'pagamento.metodo': 'Payment Method',
    'pagamento.dinheiro': '💵 Cash', 'pagamento.credito': '💳 Credit Card',
    'pagamento.debito': '💳 Debit Card', 'pagamento.pix': '📱 PIX',
    'pagamento.recebido': 'Amount received', 'pagamento.troco': 'Change',
    'pagamento.confirmar': 'Confirm Payment',
    'cozinha.titulo': '🍳 Kitchen', 'cozinha.pendentes': 'Pending',
    'cozinha.em_preparo': 'Preparing', 'cozinha.prontos': 'Ready',
    'cozinha.nenhum': 'No orders', 'cozinha.nenhum_preparo': 'Nothing being prepared',
    'cozinha.nenhum_pronto': 'Nothing ready', 'cozinha.mesa': 'Table',
    'produto.estoque': 'Available stock', 'produto.controla': 'Track stock',
    'produto.sem_estoque': 'Out of stock', 'produto.ultimas': 'Last',
    'geral.salvar': 'Save', 'geral.cancelar': 'Cancel', 'geral.fechar': 'Close', 'geral.confirmar': 'Confirm',
    'geral.erro': 'Error', 'geral.sucesso': 'Success', 'geral.carregando': 'Loading...',
  },
  fr: {
    'nav.mesas': 'Tables', 'nav.cozinha': 'Cuisine', 'nav.estoque': 'Stock',
    'nav.produtos': 'Produits', 'nav.usuarios': 'Utilisateurs', 'nav.historico': 'Historique',
    'nav.relatorios': 'Rapports', 'nav.sair': 'Déconnexion',
    'mesas.titulo': '🪑 Tables', 'mesas.editar': 'Cliquez ✏️ pour modifier la table',
    'mesas.livre': 'Libre', 'mesas.ocupada': 'Occupée', 'mesas.reservada': 'Réservée',
    'mesas.limpeza': 'Nettoyage', 'mesas.fechando': 'Fermeture', 'mesas.inativa': 'Inactive',
    'mesas.lugares': 'places', 'mesas.itens': 'article(s)', 'mesas.mais_itens': 'de plus',
    'comanda.abrir': 'Ouvrir Commande', 'comanda.fechar': 'Fermer Commande',
    'comanda.nenhuma': 'Aucune commande ouverte', 'comanda.adicionar': 'Ajouter Article',
    'comanda.itens': 'Articles de la Commande', 'comanda.total': 'Total',
    'comanda.produto': 'Produit', 'comanda.quantidade': 'Quantité',
    'comanda.observacao': 'Remarque', 'comanda.cliente': 'Nom du client (optionnel)',
    'comanda.garcom': 'Serveur', 'comanda.fatura': '🧾 Facture',
    'comanda.pagamento': 'Enregistrer Paiement', 'comanda.cancelar': 'Annuler', 'comanda.cancelar_item': 'Supprimer article',
    'comanda.abrir.btn': 'Ouvrir', 'comanda.voltar': 'Retour',
    'comanda.sem.itens': 'Aucun article',
    'status.pendente': 'En attente', 'status.em_preparo': 'En préparation',
    'status.pronto': 'Prêt', 'status.entregue': 'Livré', 'status.cancelado': 'Annulé',
    'pagamento.titulo': 'Enregistrer Paiement', 'pagamento.metodo': 'Mode de Paiement',
    'pagamento.dinheiro': '💵 Espèces', 'pagamento.credito': '💳 Carte de Crédit',
    'pagamento.debito': '💳 Carte de Débit', 'pagamento.pix': '📱 PIX',
    'pagamento.recebido': 'Montant reçu', 'pagamento.troco': 'Monnaie',
    'pagamento.confirmar': 'Confirmer le Paiement',
    'cozinha.titulo': '🍳 Cuisine', 'cozinha.pendentes': 'En attente',
    'cozinha.em_preparo': 'En préparation', 'cozinha.prontos': 'Prêts',
    'cozinha.nenhum': 'Aucune commande', 'cozinha.nenhum_preparo': 'Rien en préparation',
    'cozinha.nenhum_pronto': 'Rien de prêt', 'cozinha.mesa': 'Table',
    'produto.estoque': 'Stock disponible', 'produto.controla': 'Gérer le stock',
    'produto.sem_estoque': 'Rupture de stock', 'produto.ultimas': 'Dernières',
    'geral.salvar': 'Enregistrer', 'geral.cancelar': 'Annuler', 'geral.fechar': 'Fermer', 'geral.confirmar': 'Confirmer',
    'geral.erro': 'Erreur', 'geral.sucesso': 'Succès', 'geral.carregando': 'Chargement...',
  }
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly STORAGE_KEY = 'restaurante_locale';

  locale = signal<Locale>((localStorage.getItem(this.STORAGE_KEY) as Locale) ?? 'pt');

  currentConfig = computed(() => LOCALES.find(l => l.code === this.locale())!);
  currency = computed(() => this.currentConfig().currencyCode);
  currencySymbol = computed(() => this.currentConfig().currencySymbol);

  setLocale(code: Locale): void {
    localStorage.setItem(this.STORAGE_KEY, code);
    this.locale.set(code);
  }

  t(key: string): string {
    return TRANSLATIONS[this.locale()][key] ?? TRANSLATIONS['pt'][key] ?? key;
  }

  formatCurrency(value: number): string {
    const cfg = this.currentConfig();
    return new Intl.NumberFormat(
      cfg.code === 'pt' ? 'pt-BR' : cfg.code === 'fr' ? 'fr-FR' : 'en-GB',
      { style: 'currency', currency: cfg.currencyCode }
    ).format(value);
  }
}
