import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { NgClass } from '@angular/common';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ComandaResponse, ProdutoResponse, AdicionarItemRequest, PagamentoResponse, OpcaoGrupoDTO } from '../../core/models/models';
import { WebSocketService } from '../../core/services/websocket.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-abrir-comanda-dialog',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ i18n.t('comanda.abrir') }}</h2>
    <mat-dialog-content>
      <mat-form-field style="width:100%; margin-top:8px">
        <mat-label>{{ i18n.t('comanda.cliente') }}</mat-label>
        <input matInput [(ngModel)]="nome" placeholder="Ex: João Silva" (keyup.enter)="confirmar()">
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>{{ i18n.t('comanda.cancelar') }}</button>
      <button mat-raised-button color="primary" (click)="confirmar()">{{ i18n.t('comanda.abrir.btn') }}</button>
    </mat-dialog-actions>
  `
})
export class AbrirComandaDialogComponent {
  private dialogRef = inject(MatDialogRef<AbrirComandaDialogComponent>);
  i18n = inject(I18nService);
  nome = '';
  confirmar() { this.dialogRef.close(this.nome.trim()); }
}

@Component({
  selector: 'app-pagamento-dialog',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ i18n.t('pagamento.titulo') }}</h2>
    <mat-dialog-content>
      <p>{{ i18n.t('comanda.total') }}: <strong>{{ i18n.formatCurrency(data.total) }}</strong></p>
      <mat-form-field style="width:100%; margin-top:8px">
        <mat-label>{{ i18n.t('pagamento.metodo') }}</mat-label>
        <mat-select [(ngModel)]="metodo">
          <mat-option value="DINHEIRO">{{ i18n.t('pagamento.dinheiro') }}</mat-option>
          <mat-option value="CARTAO_CREDITO">{{ i18n.t('pagamento.credito') }}</mat-option>
          <mat-option value="CARTAO_DEBITO">{{ i18n.t('pagamento.debito') }}</mat-option>
          <mat-option value="PIX">{{ i18n.t('pagamento.pix') }}</mat-option>
        </mat-select>
      </mat-form-field>
      @if (metodo === 'DINHEIRO') {
        <mat-form-field style="width:100%">
          <mat-label>{{ i18n.t('pagamento.recebido') }} ({{ i18n.currencySymbol() }})</mat-label>
          <input matInput type="number" [(ngModel)]="valorRecebido" [min]="data.total" step="0.01">
        </mat-form-field>
      }
      @if (metodo === 'DINHEIRO' && valorRecebido >= data.total) {
        <p style="color:#4caf50; font-weight:600">{{ i18n.t('pagamento.troco') }}: {{ i18n.formatCurrency(valorRecebido - data.total) }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>{{ i18n.t('geral.cancelar') }}</button>
      <button mat-raised-button color="primary" (click)="confirmar()" [disabled]="!metodo || (metodo === 'DINHEIRO' && valorRecebido < data.total)">
        {{ i18n.t('pagamento.confirmar') }}
      </button>
    </mat-dialog-actions>
  `
})
export class PagamentoDialogComponent {
  dialogRef = inject(MatDialogRef<PagamentoDialogComponent>);
  data: { total: number } = inject(MAT_DIALOG_DATA);
  i18n = inject(I18nService);
  metodo = 'PIX';
  valorRecebido = this.data?.total ?? 0;
  confirmar() {
    this.dialogRef.close({ metodo: this.metodo, valor: this.metodo === 'DINHEIRO' ? this.valorRecebido : this.data.total });
  }
}

@Component({
  selector: 'app-acompanhamento-dialog',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatDialogModule, MatIconModule, MatCheckboxModule, MatRadioModule, MatDividerModule],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:10px">
      @if (data.produto.imagemUrl) {
        <img [src]="data.produto.imagemUrl" style="width:48px;height:48px;border-radius:8px;object-fit:cover">
      }
      {{ data.produto.nome }}
    </h2>
    <mat-dialog-content style="min-width:300px; max-width:420px">
      @if (data.produto.descricao) {
        <p style="color:#64748b; font-size:13px; margin:0 0 16px">{{ data.produto.descricao }}</p>
      }
      @for (grupo of data.produto.opcaoGrupos; track grupo.id) {
        <div style="margin-bottom:16px">
          <div style="font-weight:600; font-size:14px; margin-bottom:6px; display:flex; align-items:center; gap:6px">
            {{ grupo.nome }}
            @if (grupo.obrigatorio) {
              <span style="background:#fee2e2;color:#dc2626;font-size:10px;padding:1px 6px;border-radius:10px;font-weight:600">Obrigatório</span>
            }
          </div>
          @if (grupo.multiplo) {
            @for (item of grupo.itens; track item.id) {
              <label style="display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer">
                <mat-checkbox [(ngModel)]="checkState[grupo.id + '_' + item.id]" color="primary"></mat-checkbox>
                <span style="flex:1">{{ item.nome }}</span>
                @if (item.precoAdicional > 0) {
                  <span style="color:#64748b;font-size:12px">+{{ i18n.formatCurrency(item.precoAdicional) }}</span>
                }
              </label>
            }
          } @else {
            @for (item of grupo.itens; track item.id) {
              <label style="display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer">
                <mat-radio-button [value]="item.id" [checked]="radioState[grupo.id] === item.id"
                                  (change)="radioState[grupo.id] = item.id" color="primary"></mat-radio-button>
                <span style="flex:1">{{ item.nome }}</span>
                @if (item.precoAdicional > 0) {
                  <span style="color:#64748b;font-size:12px">+{{ i18n.formatCurrency(item.precoAdicional) }}</span>
                }
              </label>
            }
          }
        </div>
        <mat-divider />
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>{{ i18n.t('geral.cancelar') }}</button>
      <button mat-raised-button color="primary" (click)="confirmar()" [disabled]="!valido()">
        {{ i18n.t('geral.confirmar') }}
      </button>
    </mat-dialog-actions>
  `
})
export class AcompanhamentoDialogComponent {
  dialogRef = inject(MatDialogRef<AcompanhamentoDialogComponent>);
  data: { produto: ProdutoResponse } = inject(MAT_DIALOG_DATA);
  i18n = inject(I18nService);

  // estado dos checkboxes: "grupoId_itemId" -> boolean
  checkState: Record<string, boolean> = {};
  // estado dos radios: grupoId -> itemId selecionado
  radioState: Record<number, number> = {};

  valido(): boolean {
    return this.data.produto.opcaoGrupos
      .filter(g => g.obrigatorio)
      .every(g => g.multiplo
        ? g.itens.some(i => this.checkState[g.id + '_' + i.id])
        : this.radioState[g.id] != null
      );
  }

  confirmar(): void {
    // retorna lista de nomes de acompanhamentos escolhidos (itens separados na comanda)
    const acompanhamentos: { nome: string; precoAdicional: number }[] = [];
    for (const grupo of this.data.produto.opcaoGrupos) {
      if (grupo.multiplo) {
        grupo.itens
          .filter(i => this.checkState[grupo.id + '_' + i.id])
          .forEach(i => acompanhamentos.push({ nome: i.nome, precoAdicional: Number(i.precoAdicional) }));
      } else if (this.radioState[grupo.id] != null) {
        const item = grupo.itens.find(i => i.id === this.radioState[grupo.id]);
        if (item) acompanhamentos.push({ nome: item.nome, precoAdicional: Number(item.precoAdicional) });
      }
    }
    this.dialogRef.close(acompanhamentos);
  }
}

@Component({
  selector: 'app-comanda',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatDividerModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule,
    MatCheckboxModule, MatRadioModule, NgClass
  ],
  template: `
    <div class="container-page">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:16px">
        <button mat-icon-button (click)="voltar()"><mat-icon>arrow_back</mat-icon></button>
        <div>
          <h1 style="margin:0">{{ i18n.t('nav.mesas') }} {{ mesaId() }}</h1>
          @if (comanda()?.nomeCliente) {
            <span style="color:#666; font-size:14px">
              <mat-icon style="font-size:16px;vertical-align:middle">person</mat-icon>
              {{ comanda()!.nomeCliente }}
            </span>
          }
        </div>
      </div>

      @if (loading()) {
        <div style="text-align:center;margin-top:64px"><mat-progress-spinner mode="indeterminate" /></div>
      } @else if (!comanda()) {
        <mat-card>
          <mat-card-content style="text-align:center;padding:32px">
            <mat-icon style="font-size:64px;color:#ccc">receipt_long</mat-icon>
            <p>{{ i18n.t('comanda.nenhuma') }}</p>
            <button mat-raised-button color="primary" (click)="abrirComanda()">{{ i18n.t('comanda.abrir') }}</button>
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="comanda-grid">

          @if (comanda()!.status === 'FECHANDO') {
            <!-- FATURA -->
            <mat-card style="border-top: 4px solid #ff9800; grid-column: 1 / -1">
              <mat-card-header>
                <mat-card-title>{{ i18n.t('comanda.fatura') }} — Mesa {{ mesaId() }}</mat-card-title>
                <mat-card-subtitle>
                  @if (comanda()!.nomeCliente) { {{ comanda()!.nomeCliente }} · }
                  {{ i18n.t('comanda.garcom') }}: {{ comanda()!.garcomNome }}
                </mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                @for (item of comanda()!.itens; track item.id) {
                  @if (item.status !== 'CANCELADO') {
                    <div class="item-row">
                      <span>{{ item.produtoNome }} <span style="color:#666">x{{ item.quantidade }}</span></span>
                      <span>{{ i18n.formatCurrency(item.subtotal) }}</span>
                    </div>
                    <mat-divider/>
                  }
                }
                <div class="item-row" style="font-size:20px; font-weight:700; margin-top:12px; color:#1976d2">
                  <span>{{ i18n.t('comanda.total') }}</span>
                  <span>{{ i18n.formatCurrency(comanda()!.total) }}</span>
                </div>
              </mat-card-content>
              <mat-card-actions style="padding:16px">
                <button mat-raised-button color="primary" style="width:100%; height:48px; font-size:16px"
                        (click)="registrarPagamento()">
                  <mat-icon>payments</mat-icon> {{ i18n.t('comanda.pagamento') }}
                </button>
              </mat-card-actions>
            </mat-card>

          } @else {
          <mat-card>
            <mat-card-header>
              <mat-card-title>{{ i18n.t('comanda.adicionar') }}</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <!-- Grade de produtos -->
              <div class="produto-grid">
                @for (produto of produtos(); track produto.id) {
                  <div class="produto-card"
                       [class.esgotado]="!produto.disponivel"
                       [class.selecionado]="itemForm.get('produtoId')?.value === produto.id"
                       [class.estoque-baixo]="produto.controlaEstoque && produto.disponivel && produto.quantidadeEstoque <= 3"
                       (click)="selecionarProduto(produto)">

                    <!-- Badge de status -->
                    @if (!produto.disponivel) {
                      <div class="stock-badge esgotado-badge">
                        <mat-icon style="font-size:12px;width:12px;height:12px">block</mat-icon>
                        {{ i18n.t('produto.sem_estoque') }}
                      </div>
                    } @else if (produto.controlaEstoque && produto.quantidadeEstoque <= 3) {
                      <div class="stock-badge alerta-badge">
                        <mat-icon style="font-size:12px;width:12px;height:12px">warning</mat-icon>
                        {{ i18n.t('produto.ultimas') }}: {{ produto.quantidadeEstoque }}
                      </div>
                    } @else if (produto.controlaEstoque) {
                      <div class="stock-badge ok-badge">
                        <mat-icon style="font-size:12px;width:12px;height:12px">inventory_2</mat-icon>
                        {{ produto.quantidadeEstoque }}
                      </div>
                    }

                    <!-- Foto do produto -->
                    @if (produto.imagemUrl) {
                      <div class="produto-foto">
                        <img [src]="produto.imagemUrl" [alt]="produto.nome" (error)="onImgError($event)">
                      </div>
                    }

                    <!-- Badge de acompanhamentos -->
                    @if (produto.opcaoGrupos?.length) {
                      <div class="acomp-badge">
                        <mat-icon style="font-size:10px;width:10px;height:10px">tune</mat-icon>
                        opções
                      </div>
                    }

                    <div class="produto-nome">{{ produto.nome }}</div>
                    <div class="produto-preco">{{ i18n.formatCurrency(produto.preco) }}</div>
                  </div>
                }
              </div>

              <!-- Produto selecionado — detalhes do pedido -->
              @if (produtoSelecionado()) {
                <div class="pedido-panel">
                  <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px">
                    <mat-icon color="primary">check_circle</mat-icon>
                    <strong>{{ produtoSelecionado()!.nome }}</strong>
                    <span style="color:#64748b; font-size:13px">{{ i18n.formatCurrency(produtoSelecionado()!.preco) }}</span>
                  </div>
                  @if (acompanhamentosPendentes().length) {
                    <div style="margin-bottom:10px; padding:8px 10px; background:#f0fdf4; border-radius:8px; border:1px solid #bbf7d0">
                      <div style="font-size:11px; font-weight:600; color:#16a34a; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.5px">
                        Acompanhamentos
                      </div>
                      @for (a of acompanhamentosPendentes(); track a.nome) {
                        <div style="display:flex; justify-content:space-between; font-size:12px; color:#166534; padding:1px 0">
                          <span>• {{ a.nome }}</span>
                          @if (a.precoAdicional > 0) {
                            <span>+{{ i18n.formatCurrency(a.precoAdicional) }}</span>
                          }
                        </div>
                      }
                    </div>
                  }
                  <form [formGroup]="itemForm" (ngSubmit)="adicionarItem()" style="display:flex; gap:8px; align-items:flex-start; flex-wrap:wrap">
                    <mat-form-field style="width:100px">
                      <mat-label>{{ i18n.t('comanda.quantidade') }}</mat-label>
                      <input matInput type="number" formControlName="quantidade" min="1"
                             [max]="produtoSelecionado()!.controlaEstoque ? produtoSelecionado()!.quantidadeEstoque : 999">
                    </mat-form-field>
                    <mat-form-field style="flex:1; min-width:160px">
                      <mat-label>{{ i18n.t('comanda.observacao') }}</mat-label>
                      <input matInput formControlName="observacao" placeholder="Sem cebola...">
                    </mat-form-field>
                    <button mat-raised-button color="primary" type="submit"
                            [disabled]="itemForm.invalid || !produtoSelecionado()?.disponivel"
                            style="height:56px; margin-top:0">
                      <mat-icon>add</mat-icon> {{ i18n.t('comanda.adicionar') }}
                    </button>
                  </form>
                </div>
              }
            </mat-card-content>
          </mat-card>

          <mat-card>
            <mat-card-header>
              <mat-card-title>{{ i18n.t('comanda.itens') }}</mat-card-title>
              <mat-card-subtitle>{{ i18n.t('comanda.total') }}: {{ i18n.formatCurrency(comanda()!.total) }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              @if (comanda()!.itens.length === 0) {
                <p style="text-align:center;color:#999">{{ i18n.t('comanda.sem.itens') }}</p>
              }
              @for (item of comanda()!.itens; track item.id) {
                <div class="item-row" [class.item-cancelado]="item.status === 'CANCELADO'">
                  <div style="flex:1; min-width:0">
                    <strong>{{ item.produtoNome }}</strong>
                    <span style="color:#666"> x{{ item.quantidade }}</span>
                    @if (item.observacao) {
                      <div style="color:#94a3b8; font-size:11px; margin-top:1px">{{ item.observacao }}</div>
                    }
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
                    <span class="item-status" [ngClass]="item.status.toLowerCase()">
                      {{ getStatusLabel(item.status) }}
                    </span>
                    <span style="min-width:60px;text-align:right">{{ i18n.formatCurrency(item.subtotal) }}</span>
                    @if (item.status === 'PENDENTE') {
                      <button mat-icon-button color="warn" style="width:28px;height:28px"
                              (click)="cancelarItem(item.id)"
                              [title]="i18n.t('comanda.cancelar_item')">
                        <mat-icon style="font-size:16px;width:16px;height:16px">remove_circle_outline</mat-icon>
                      </button>
                    }
                  </div>
                </div>
                <mat-divider />
              }
            </mat-card-content>
            <mat-card-actions>
              <button mat-raised-button color="warn" (click)="fecharComanda()"
                      [disabled]="comanda()!.itens.length === 0">
                <mat-icon>check</mat-icon> {{ i18n.t('comanda.fechar') }}
              </button>
            </mat-card-actions>
          </mat-card>
          } <!-- fim @else -->
        </div>
      }
    </div>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 12px; }
    .item-row { display:flex; justify-content:space-between; align-items:center; padding:8px 0; }
    .item-cancelado { opacity: 0.4; text-decoration: line-through; }

    .comanda-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    @media (max-width: 768px) {
      .comanda-grid {
        grid-template-columns: 1fr;
      }
      .produto-grid {
        grid-template-columns: repeat(2, 1fr) !important;
        max-height: 240px !important;
      }
    }
    .item-status {
      padding: 2px 8px; border-radius: 8px; font-size: 12px; color: white;
      &.pendente    { background: #ff9800; }
      &.em_preparo  { background: #2196f3; }
      &.pronto      { background: #4caf50; }
      &.entregue    { background: #9e9e9e; }
      &.cancelado   { background: #f44336; }
    }

    /* Grade de produtos */
    .produto-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
      gap: 8px;
      margin-bottom: 16px;
      max-height: 320px;
      overflow-y: auto;
      padding: 4px 2px;
    }

    .produto-card {
      position: relative;
      border: 2px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 8px 8px;
      cursor: pointer;
      transition: all 0.15s ease;
      background: white;
      min-height: 72px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;

      &:hover:not(.esgotado) {
        border-color: #6366f1;
        box-shadow: 0 2px 8px rgba(99,102,241,0.15);
        transform: translateY(-1px);
      }

      &.selecionado {
        border-color: #6366f1;
        background: #eef2ff;
        box-shadow: 0 0 0 3px rgba(99,102,241,0.2);
      }

      &.esgotado {
        opacity: 0.45;
        cursor: not-allowed;
        background: #f8fafc;
        .produto-nome { text-decoration: line-through; color: #94a3b8; }
      }

      &.estoque-baixo {
        border-color: #f59e0b;
        background: #fffbeb;
      }
    }

    .stock-badge {
      position: absolute;
      top: 4px;
      right: 4px;
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 2px 5px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 600;
      line-height: 1.4;
    }

    .esgotado-badge { background: #fee2e2; color: #dc2626; }
    .alerta-badge   { background: #fef3c7; color: #d97706; }
    .ok-badge       { background: #dcfce7; color: #16a34a; }

    .produto-nome {
      font-size: 13px;
      font-weight: 600;
      color: #1e293b;
      line-height: 1.3;
      margin-top: 18px;
    }

    .produto-foto {
      width: 100%;
      height: 72px;
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 4px;
      margin-top: 14px;
      img { width: 100%; height: 100%; object-fit: cover; }
    }

    .acomp-badge {
      position: absolute;
      bottom: 28px;
      right: 4px;
      display: flex;
      align-items: center;
      gap: 2px;
      background: #e0e7ff;
      color: #4338ca;
      font-size: 9px;
      font-weight: 700;
      padding: 2px 5px;
      border-radius: 6px;
    }

    .produto-preco {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }

    .pedido-panel {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 14px;
      margin-top: 4px;
    }
  `]
})
export class ComandaComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private ws = inject(WebSocketService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  i18n = inject(I18nService);
  private wsSub?: Subscription;

  mesaId = signal<number>(0);
  comanda = signal<ComandaResponse | null>(null);
  produtos = signal<ProdutoResponse[]>([]);
  produtoSelecionado = signal<ProdutoResponse | null>(null);
  acompanhamentosPendentes = signal<{ nome: string; precoAdicional: number }[]>([]);
  loading = signal(true);

  itemForm: FormGroup = this.fb.group({
    produtoId: [null, Validators.required],
    quantidade: [1, [Validators.required, Validators.min(1)]],
    observacao: ['']
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('mesaId'));
    this.mesaId.set(id);
    this.comanda.set(null); // limpa estado anterior
    this.carregarDados();
    this.wsSub = this.ws.subscribe<ComandaResponse>(`/topic/mesa/${id}`)
      .subscribe((data: ComandaResponse) => { if (data && typeof data === 'object') this.comanda.set(data); });
  }

  ngOnDestroy(): void { this.wsSub?.unsubscribe(); }

  carregarDados(): void {
    this.loading.set(true);
    this.http.get<ProdutoResponse[]>(`${environment.apiUrl}/cardapio/produtos`).subscribe(
      (data: ProdutoResponse[]) => this.produtos.set(data)
    );
    this.http.get<ComandaResponse>(`${environment.apiUrl}/comandas/mesa/${this.mesaId()}`).subscribe({
      next: (data: ComandaResponse) => { this.comanda.set(data); this.loading.set(false); },
      error: () => { this.comanda.set(null); this.loading.set(false); }
    });
  }

  abrirComanda(): void {
    const ref = this.dialog.open(AbrirComandaDialogComponent, { width: '360px' });
    ref.afterClosed().subscribe((nomeCliente: string | undefined) => {
      if (nomeCliente === undefined) return; // cancelou
      this.http.post<ComandaResponse>(`${environment.apiUrl}/comandas`, {
        mesaId: this.mesaId(),
        nomeCliente: nomeCliente || null
      }).subscribe({
        next: (data: ComandaResponse) => { this.comanda.set(data); this.snackBar.open('Comanda aberta!', 'OK', { duration: 2000 }); },
        error: () => this.snackBar.open('Erro ao abrir comanda', 'Fechar', { duration: 3000 })
      });
    });
  }

  selecionarProduto(produto: ProdutoResponse): void {
    if (!produto.disponivel) return;

    if (produto.opcaoGrupos?.length) {
      const ref = this.dialog.open(AcompanhamentoDialogComponent, {
        data: { produto }, width: '460px', maxHeight: '90vh'
      });
      ref.afterClosed().subscribe((acomp: { nome: string; precoAdicional: number }[] | undefined) => {
        if (acomp === undefined) return; // cancelou
        this.acompanhamentosPendentes.set(acomp);
        this.produtoSelecionado.set(produto);
        this.itemForm.patchValue({ produtoId: produto.id, quantidade: 1, observacao: '' });
      });
    } else {
      this.acompanhamentosPendentes.set([]);
      this.produtoSelecionado.set(produto);
      this.itemForm.patchValue({ produtoId: produto.id, quantidade: 1, observacao: '' });
    }
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  adicionarItem(): void {
    if (!this.comanda() || this.itemForm.invalid) return;
    const req: AdicionarItemRequest = this.itemForm.value;
    const prod = this.produtoSelecionado();
    const acomps = this.acompanhamentosPendentes();

    // validação de estoque no frontend
    if (prod?.controlaEstoque && req.quantidade > prod.quantidadeEstoque) {
      this.snackBar.open(`Estoque insuficiente. Disponível: ${prod.quantidadeEstoque}`, 'Fechar', { duration: 4000 });
      return;
    }

    // monta observação com acompanhamentos escolhidos
    const obsAcomp = acomps.length ? acomps.map(a => a.nome).join(', ') : '';
    const obsBase = req.observacao?.trim() ?? '';
    const observacaoFinal = [obsAcomp, obsBase].filter(Boolean).join(' | ');

    const reqFinal: AdicionarItemRequest = { ...req, observacao: observacaoFinal || undefined };

    this.http.post<ComandaResponse>(`${environment.apiUrl}/comandas/${this.comanda()!.id}/itens`, reqFinal).subscribe({
      next: (data: ComandaResponse) => {
        this.comanda.set(data);
        if (prod?.controlaEstoque) {
          const novaQtd = prod.quantidadeEstoque - req.quantidade;
          this.produtos.update((list: ProdutoResponse[]) => list.map((p: ProdutoResponse) =>
            p.id === prod.id ? { ...p, quantidadeEstoque: novaQtd, disponivel: novaQtd > 0 } : p
          ));
          if (novaQtd === 0) {
            this.produtoSelecionado.set(null);
          } else {
            this.produtoSelecionado.update((p: ProdutoResponse | null) => p ? { ...p, quantidadeEstoque: novaQtd } : null);
          }
        }
        this.acompanhamentosPendentes.set([]);
        this.itemForm.reset({ quantidade: 1 });
        this.snackBar.open('Item adicionado!', 'OK', { duration: 2000 });
      },
      error: (err: { error?: { message?: string } }) => {
        this.snackBar.open(err?.error?.message ?? 'Erro ao adicionar item', 'Fechar', { duration: 4000 });
      }
    });
  }

  cancelarItem(itemId: number): void {
    const comanda = this.comanda();
    if (!comanda) return;
    this.http.delete<ComandaResponse>(`${environment.apiUrl}/comandas/${comanda.id}/itens/${itemId}`).subscribe({
      next: (data: ComandaResponse) => {
        this.comanda.set(data);
        this.snackBar.open('Item removido', 'OK', { duration: 2000 });
      },
      error: (err: { error?: { message?: string } }) =>
        this.snackBar.open(err?.error?.message ?? 'Erro ao remover item', 'Fechar', { duration: 3000 })
    });
  }

  registrarPagamento(): void {
    const ref = this.dialog.open(PagamentoDialogComponent, { width: '400px', data: { total: this.comanda()!.total } });
    ref.afterClosed().subscribe((result: { metodo: string; valor: number } | undefined) => {
      if (!result) return;
      this.http.post<PagamentoResponse>(`${environment.apiUrl}/comandas/${this.comanda()!.id}/pagamento`, result).subscribe({
        next: (p: PagamentoResponse) => {
          const troco = p.troco > 0 ? ` | Troco: ${this.i18n.formatCurrency(p.troco)}` : '';
          this.snackBar.open(`Pagamento registrado!${troco}`, 'OK', { duration: 4000 });
          this.router.navigate(['/mesas']);
        },
        error: () => this.snackBar.open('Erro ao registrar pagamento', 'Fechar', { duration: 3000 })
      });
    });
  }

  fecharComanda(): void {
    if (!this.comanda()) return;
    this.http.put(`${environment.apiUrl}/comandas/${this.comanda()!.id}/fechar`, {}).subscribe({
      next: (data: any) => {
        this.comanda.set(data); // mostra a fatura, não redireciona
        this.snackBar.open('Comanda fechada. Registre o pagamento.', 'OK', { duration: 3000 });
      },
      error: () => this.snackBar.open('Erro ao fechar comanda', 'Fechar', { duration: 3000 })
    });
  }

  voltar(): void { this.router.navigate(['/mesas']); }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDENTE: 'status.pendente', EM_PREPARO: 'status.em_preparo',
      PRONTO: 'status.pronto', ENTREGUE: 'status.entregue', CANCELADO: 'status.cancelado'
    };
    return this.i18n.t(map[status] ?? status);
  }
}
