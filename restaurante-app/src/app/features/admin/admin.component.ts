import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';
import { NgClass, CurrencyPipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { ProdutoResponse, CategoriaResponse, OpcaoGrupoDTO } from '../../core/models/models';

@Component({
  selector: 'app-opcao-grupo-dialog',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, MatButtonModule, MatIconModule, MatDialogModule,
            MatFormFieldModule, MatInputModule, MatSlideToggleModule, MatDividerModule],
  template: `
    <h2 mat-dialog-title>Acompanhamentos — {{ data.produto.nome }}</h2>
    <mat-dialog-content style="min-width:360px; max-width:500px; max-height:70vh; overflow-y:auto">
      @for (grupo of grupos; track $index) {
        <div style="border:1px solid #e2e8f0; border-radius:8px; padding:12px; margin-bottom:12px">
          <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px">
            <input [(ngModel)]="grupo.nome" placeholder="Nome do grupo (ex: Acompanhamento)"
                   style="flex:1; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; font-size:13px">
            <mat-slide-toggle [(ngModel)]="grupo.obrigatorio" color="warn" style="font-size:11px">Obrig.</mat-slide-toggle>
            <mat-slide-toggle [(ngModel)]="grupo.multiplo" color="primary" style="font-size:11px">Multi</mat-slide-toggle>
            <button mat-icon-button color="warn" (click)="removerGrupo($index)">
              <mat-icon>delete</mat-icon>
            </button>
          </div>
          @for (item of grupo.itens; track $index; let ii = $index) {
            <div style="display:flex; gap:6px; align-items:center; margin-bottom:4px; padding-left:8px">
              <input [(ngModel)]="item.nome" placeholder="Opção (ex: Arroz)"
                     style="flex:1; border:1px solid #e2e8f0; border-radius:6px; padding:4px 8px; font-size:12px">
              <input [(ngModel)]="item.precoAdicional" type="number" placeholder="+R$" min="0" step="0.50"
                     style="width:70px; border:1px solid #e2e8f0; border-radius:6px; padding:4px 8px; font-size:12px">
              <button mat-icon-button color="warn" style="width:28px;height:28px" (click)="removerItem($index, ii)">
                <mat-icon style="font-size:16px">close</mat-icon>
              </button>
            </div>
          }
          <button mat-button color="primary" style="font-size:12px; margin-top:4px" (click)="addItem($index)">
            <mat-icon style="font-size:14px">add</mat-icon> Adicionar opção
          </button>
        </div>
      }
      <button mat-stroked-button color="primary" style="width:100%" (click)="addGrupo()">
        <mat-icon>add</mat-icon> Novo grupo de opções
      </button>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="salvar()">Salvar</button>
    </mat-dialog-actions>
  `
})
export class OpcaoGrupoDialogComponent {
  dialogRef = inject(MatDialogRef<OpcaoGrupoDialogComponent>);
  data: { produto: ProdutoResponse } = inject(MAT_DIALOG_DATA);

  grupos: { nome: string; obrigatorio: boolean; multiplo: boolean; itens: { nome: string; precoAdicional: number }[] }[] =
    (this.data.produto.opcaoGrupos ?? []).map(g => ({
      nome: g.nome, obrigatorio: g.obrigatorio, multiplo: g.multiplo,
      itens: g.itens.map(i => ({ nome: i.nome, precoAdicional: Number(i.precoAdicional) }))
    }));

  addGrupo() { this.grupos.push({ nome: '', obrigatorio: false, multiplo: false, itens: [] }); }
  addItem(gi: number) { this.grupos[gi].itens.push({ nome: '', precoAdicional: 0 }); }
  removerGrupo(gi: number) { this.grupos.splice(gi, 1); }
  removerItem(gi: number, ii: number) { this.grupos[gi].itens.splice(ii, 1); }
  salvar() { (this.dialogRef as MatDialogRef<OpcaoGrupoDialogComponent, unknown>).close(this.grupos); }
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    ReactiveFormsModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatTableModule, MatSlideToggleModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule,
    MatChipsModule, MatTabsModule, MatTooltipModule, NgClass, CurrencyPipe
  ],
  template: `
    <div class="container-page">
      <h1>⚙️ Gestão de Produtos</h1>

      <div class="admin-grid">

        <!-- FORMULÁRIO -->
        <mat-card>
          <mat-card-header>
            <mat-card-title>{{ editando() ? 'Editar Produto' : 'Novo Produto' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="salvar()">

              <mat-form-field class="full-width">
                <mat-label>Nome</mat-label>
                <input matInput formControlName="nome">
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Descrição</mat-label>
                <textarea matInput formControlName="descricao" rows="2"></textarea>
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Categoria</mat-label>
                <mat-select formControlName="categoriaId">
                  @for (cat of categorias(); track cat.id) {
                    <mat-option [value]="cat.id">{{ cat.nome }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Preço (R$)</mat-label>
                <input matInput type="number" formControlName="preco" step="0.01" min="0">
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Tempo de preparo (min)</mat-label>
                <input matInput type="number" formControlName="tempoPreparoMin" min="1">
              </mat-form-field>

              <!-- Controle de estoque -->
              <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px">
                <mat-slide-toggle formControlName="controlaEstoque" color="primary">
                  Controlar estoque
                </mat-slide-toggle>
              </div>
              @if (form.get('controlaEstoque')?.value) {
                <mat-form-field class="full-width">
                  <mat-label>Quantidade em estoque</mat-label>
                  <input matInput type="number" formControlName="quantidadeEstoque" min="0">
                  <mat-hint>Será deduzido a cada venda. Produto fica indisponível ao zerar.</mat-hint>
                </mat-form-field>
              }

              <!-- Foto via URL -->
              <mat-form-field class="full-width">
                <mat-label>URL da foto (opcional)</mat-label>
                <input matInput formControlName="imagemUrl" placeholder="https://...">
                <mat-icon matSuffix>image</mat-icon>
              </mat-form-field>

              <!-- Preview da imagem -->
              @if (form.get('imagemUrl')?.value) {
                <div style="margin-bottom:12px; text-align:center">
                  <img [src]="form.get('imagemUrl')?.value"
                       alt="preview"
                       style="max-width:100%; max-height:150px; border-radius:8px; object-fit:cover"
                       (error)="onImgError($event)">
                </div>
              }

              <!-- Upload de arquivo -->
              <div style="margin-bottom:12px">
                <span style="color:#666; font-size:13px">ou faça upload de uma imagem:</span>
                <br>
                <input type="file" accept="image/*" #fileInput
                       (change)="onFileSelected($event)"
                       style="margin-top:8px">
                @if (uploadingImage()) {
                  <mat-progress-spinner diameter="20" mode="indeterminate" style="display:inline-block; margin-left:8px" />
                }
              </div>

              <div style="display:flex; gap:8px">
                <button mat-raised-button color="primary" type="submit"
                        [disabled]="form.invalid || saving()" class="full-width">
                  @if (saving()) { <mat-progress-spinner diameter="18" mode="indeterminate" /> }
                  @else { {{ editando() ? 'Salvar' : 'Criar Produto' }} }
                </button>
                @if (editando()) {
                  <button mat-button type="button" (click)="cancelarEdicao()">
                    Cancelar
                  </button>
                }
              </div>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- LISTA DE PRODUTOS -->
        <mat-card>
          <mat-card-header>
            <mat-card-title>Produtos ({{ produtos().length }})</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (loading()) {
              <div style="text-align:center; padding:32px">
                <mat-progress-spinner mode="indeterminate" />
              </div>
            } @else {
              <div class="produto-lista">
                @for (p of produtos(); track p.id) {
                  <div class="produto-item" [ngClass]="{'editando': produtoEditandoId() === p.id}">
                    <div class="produto-img">
                      @if (p.imagemUrl) {
                        <img [src]="p.imagemUrl" alt="foto" (error)="onImgError($event)">
                      } @else {
                        <mat-icon style="font-size:48px; color:#ddd">fastfood</mat-icon>
                      }
                    </div>
                    <div class="produto-info">
                      <strong>{{ p.nome }}</strong>
                      <span class="categoria-badge">{{ p.categoriaNome }}</span>
                      <span style="color:#1976d2; font-weight:500">{{ p.preco | currency:'BRL' }}</span>
                      @if (p.descricao) {
                        <small style="color:#666">{{ p.descricao }}</small>
                      }
                    </div>
                    <div class="produto-acoes">
                      <mat-slide-toggle
                        [checked]="p.disponivel"
                        (change)="alternarDisponibilidade(p)"
                        color="primary">
                      </mat-slide-toggle>
                      <button mat-icon-button color="primary" (click)="editar(p)" matTooltip="Editar">
                        <mat-icon>edit</mat-icon>
                      </button>
                      <button mat-icon-button [color]="p.opcaoGrupos?.length ? 'accent' : 'default'"
                              (click)="abrirOpcoes(p)" matTooltip="Acompanhamentos">
                        <mat-icon>tune</mat-icon>
                      </button>
                      <button mat-icon-button color="warn" (click)="deletar(p)" matTooltip="Deletar">
                        <mat-icon>delete</mat-icon>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 12px; }

    .admin-grid {
      display: grid;
      grid-template-columns: 1fr 1.5fr;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 768px) {
      .admin-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }
      /* lista de produtos mais compacta no mobile */
      .produto-item {
        grid-template-columns: 52px 1fr auto !important;
        gap: 8px !important;
        padding: 6px !important;
      }
      .produto-img {
        width: 52px !important;
        height: 52px !important;
      }
      .produto-acoes {
        flex-direction: row !important;
        gap: 0 !important;
      }
    }

    .produto-lista { display: flex; flex-direction: column; gap: 8px; max-height: 70vh; overflow-y: auto; }
    .produto-item {
      display: grid; grid-template-columns: 72px 1fr auto;
      gap: 12px; align-items: center; padding: 8px;
      border: 1px solid #e0e0e0; border-radius: 8px;
      &.editando { border-color: #1976d2; background: #e3f2fd; }
    }
    .produto-img {
      width: 72px; height: 72px; border-radius: 8px;
      overflow: hidden; display: flex; align-items: center; justify-content: center;
      background: #f5f5f5;
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .produto-info { display: flex; flex-direction: column; gap: 2px; min-width: 0;
      strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    }
    .produto-acoes { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .categoria-badge {
      background: #e3f2fd; color: #1976d2; padding: 2px 8px;
      border-radius: 12px; font-size: 11px; width: fit-content;
    }
  `]
})
export class AdminComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  produtos = signal<ProdutoResponse[]>([]);
  categorias = signal<CategoriaResponse[]>([]);
  loading = signal(true);
  saving = signal(false);
  uploadingImage = signal(false);
  editando = signal(false);
  produtoEditandoId = signal<number | null>(null);

  form: FormGroup = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    descricao: [''],
    categoriaId: [null, Validators.required],
    preco: [null, [Validators.required, Validators.min(0.01)]],
    tempoPreparoMin: [15, [Validators.required, Validators.min(1)]],
    imagemUrl: [''],
    controlaEstoque: [false],
    quantidadeEstoque: [0, [Validators.min(0)]]
  });

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.loading.set(true);
    this.http.get<CategoriaResponse[]>(`${environment.apiUrl}/cardapio/categorias`).subscribe(
      data => this.categorias.set(data)
    );
    this.http.get<ProdutoResponse[]>(`${environment.apiUrl}/admin/produtos`).subscribe({
      next: data => { this.produtos.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Erro ao carregar produtos', 'Fechar', { duration: 3000 }); }
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const dados = this.form.value;

    const req = this.editando()
      ? this.http.put<ProdutoResponse>(`${environment.apiUrl}/admin/produtos/${this.produtoEditandoId()}`, dados)
      : this.http.post<ProdutoResponse>(`${environment.apiUrl}/admin/produtos`, dados);

    req.subscribe({
      next: () => {
        this.snackBar.open(this.editando() ? 'Produto atualizado!' : 'Produto criado!', 'OK', { duration: 2000 });
        this.saving.set(false);
        this.cancelarEdicao();
        this.carregarDados();
      },
      error: () => {
        this.saving.set(false);
        this.snackBar.open('Erro ao salvar produto', 'Fechar', { duration: 3000 });
      }
    });
  }

  editar(p: ProdutoResponse): void {
    this.editando.set(true);
    this.produtoEditandoId.set(p.id);
    this.form.patchValue({
      nome: p.nome,
      descricao: p.descricao || '',
      categoriaId: p.categoriaId,
      preco: p.preco,
      tempoPreparoMin: p.tempoPreparoMin ?? 15,
      imagemUrl: p.imagemUrl || '',
      controlaEstoque: p.controlaEstoque ?? false,
      quantidadeEstoque: p.quantidadeEstoque ?? 0
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicao(): void {
    this.editando.set(false);
    this.produtoEditandoId.set(null);
    this.form.reset({ tempoPreparoMin: 15, controlaEstoque: false, quantidadeEstoque: 0 });
  }

  deletar(p: ProdutoResponse): void {
    if (!confirm(`Deletar "${p.nome}"?`)) return;
    this.http.delete(`${environment.apiUrl}/admin/produtos/${p.id}`).subscribe({
      next: () => {
        this.snackBar.open('Produto deletado', 'OK', { duration: 2000 });
        this.carregarDados();
      },
      error: () => this.snackBar.open('Erro ao deletar', 'Fechar', { duration: 3000 })
    });
  }

  alternarDisponibilidade(p: ProdutoResponse): void {
    this.http.patch(`${environment.apiUrl}/admin/produtos/${p.id}/disponibilidade`, {}).subscribe({
      next: () => this.carregarDados(),
      error: () => this.snackBar.open('Erro ao alterar disponibilidade', 'Fechar', { duration: 3000 })
    });
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingImage.set(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      this.form.patchValue({ imagemUrl: base64 });
      this.uploadingImage.set(false);
    };
    reader.readAsDataURL(file);
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  abrirOpcoes(p: ProdutoResponse): void {
    const ref = this.dialog.open(OpcaoGrupoDialogComponent, { data: { produto: p }, width: '540px', maxHeight: '90vh' });
    ref.afterClosed().subscribe((grupos: { nome: string; obrigatorio: boolean; multiplo: boolean; itens: { nome: string; precoAdicional: number }[] }[] | undefined) => {
      if (grupos === undefined) return;
      this.http.put<ProdutoResponse>(`${environment.apiUrl}/admin/produtos/${p.id}/opcoes`, grupos).subscribe({
        next: () => { this.snackBar.open('Opções salvas!', 'OK', { duration: 2000 }); this.carregarDados(); },
        error: () => this.snackBar.open('Erro ao salvar opções', 'Fechar', { duration: 3000 })
      });
    });
  }
}
