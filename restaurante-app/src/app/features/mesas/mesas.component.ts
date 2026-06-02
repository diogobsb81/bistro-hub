import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { NgClass, CommonModule, CurrencyPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MesaResponse } from '../../core/models/models';
import { WebSocketService } from '../../core/services/websocket.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-editar-mesa-dialog',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Editar Mesa {{ data.numero }}</h2>
    <mat-dialog-content style="padding-top:12px; min-width:300px">
      <mat-form-field style="width:100%; margin-bottom:12px">
        <mat-label>Capacidade (pessoas)</mat-label>
        <input matInput type="number" [(ngModel)]="capacidade" min="1" max="50">
      </mat-form-field>
      <div style="display:flex; align-items:center; gap:12px; margin-top:4px">
        <mat-slide-toggle [(ngModel)]="ativo" color="primary">
          {{ ativo ? 'Mesa ativa' : 'Mesa inativa' }}
        </mat-slide-toggle>
      </div>
      @if (!ativo) {
        <p style="color:#f59e0b; font-size:12px; margin-top:8px">
          ⚠️ Mesas inativas não aparecem no salão
        </p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="confirmar()" [disabled]="!capacidade || capacidade < 1">
        Salvar
      </button>
    </mat-dialog-actions>
  `
})
export class EditarMesaDialogComponent {
  dialogRef = inject(MatDialogRef<EditarMesaDialogComponent>);
  data: MesaResponse = inject(MAT_DIALOG_DATA);
  capacidade = this.data.capacidade;
  ativo = this.data.ativo ?? true;
  confirmar() { this.dialogRef.close({ capacidade: this.capacidade, ativo: this.ativo }); }
}

@Component({
  selector: 'app-mesas',
  standalone: true,
  imports: [
    MatCardModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatBadgeModule,
    MatDialogModule, NgClass, CommonModule
  ],
  template: `
    <div class="container-page">
      <div class="page-header">
        <h1>{{ i18n.t('mesas.titulo') }}</h1>
        @if (isAdmin()) {
          <span style="font-size:12px; color:#94a3b8">{{ i18n.t('mesas.editar') }}</span>
        }
      </div>

      <!-- Barra de resumo -->
      @if (!loading()) {
        <div class="resumo-bar">
          <div class="resumo-kpi">
            <div class="kpi-icon" style="background:#fee2e2">
              <mat-icon style="color:#dc2626">table_restaurant</mat-icon>
            </div>
            <div>
              <div class="kpi-val">{{ stats().ocupadas }}</div>
              <div class="kpi-lbl">Ocupadas</div>
            </div>
          </div>
          <div class="resumo-kpi">
            <div class="kpi-icon" style="background:#dcfce7">
              <mat-icon style="color:#16a34a">check_circle</mat-icon>
            </div>
            <div>
              <div class="kpi-val">{{ stats().livres }}</div>
              <div class="kpi-lbl">Livres</div>
            </div>
          </div>
          <div class="resumo-sep"></div>
          <div class="resumo-kpi">
            <div class="kpi-icon" style="background:#fff3cd">
              <mat-icon style="color:#d97706">hourglass_empty</mat-icon>
            </div>
            <div>
              <div class="kpi-val">{{ stats().pendentes }}</div>
              <div class="kpi-lbl">Pendentes</div>
            </div>
          </div>
          <div class="resumo-kpi">
            <div class="kpi-icon" style="background:#dbeafe">
              <mat-icon style="color:#2563eb">restaurant</mat-icon>
            </div>
            <div>
              <div class="kpi-val">{{ stats().emPreparo }}</div>
              <div class="kpi-lbl">Em Preparo</div>
            </div>
          </div>
          <div class="resumo-kpi">
            <div class="kpi-icon" style="background:#dcfce7">
              <mat-icon style="color:#16a34a">done_all</mat-icon>
            </div>
            <div>
              <div class="kpi-val">{{ stats().prontos }}</div>
              <div class="kpi-lbl">Prontos</div>
            </div>
          </div>
          <div class="resumo-sep"></div>
          <div class="resumo-kpi">
            <div class="kpi-icon" style="background:#f3e8ff">
              <mat-icon style="color:#7c3aed">payments</mat-icon>
            </div>
            <div>
              <div class="kpi-val">{{ i18n.formatCurrency(stats().faturamentoDia) }}</div>
              <div class="kpi-lbl">Em aberto</div>
            </div>
          </div>
        </div>
      }

      @if (loading()) {
        <div style="text-align:center;margin-top:64px">
          <mat-progress-spinner mode="indeterminate" />
        </div>
      } @else {
        <div class="card-grid">
          @for (mesa of mesas(); track mesa.id) {
            <mat-card class="mesa-card card-hover" [ngClass]="'status-' + mesa.status.toLowerCase()"
                      (click)="abrirComanda(mesa)"
                      [style.opacity]="mesa.ativo === false ? '0.5' : '1'">
              <mat-card-content style="padding: 20px; position:relative">
                @if (isAdmin()) {
                  <button mat-icon-button
                          style="position:absolute; top:4px; right:4px; width:28px; height:28px; line-height:28px"
                          (click)="editarMesa(mesa, $event)"
                          title="Editar mesa">
                    <mat-icon style="font-size:16px; width:16px; height:16px; line-height:16px">edit</mat-icon>
                  </button>
                }
                <div class="mesa-numero">{{ mesa.numero }}</div>
                <div class="mesa-capacidade">{{ mesa.capacidade }} {{ i18n.t('mesas.lugares') }}</div>
                @if (mesa.ativo === false) {
                  <div style="font-size:11px; color:#ef4444; margin-top:2px">{{ i18n.t('mesas.inativa') }}</div>
                }
                <div style="margin-top: 12px">
                  <span class="status-badge" [ngClass]="mesa.status.toLowerCase()">
                    {{ getStatusLabel(mesa.status) }}
                  </span>
                </div>
                @if (mesa.comandaAtiva) {
                  <div style="margin-top:10px; padding-top:10px; border-top:1px solid #f0f0f0">
                    @if (mesa.comandaAtiva.nomeCliente) {
                      <div style="color:#64748b; font-size:12px; margin-bottom:6px; display:flex; align-items:center; gap:4px">
                        <mat-icon style="font-size:13px;height:13px;width:13px">person</mat-icon>
                        {{ mesa.comandaAtiva.nomeCliente }}
                      </div>
                    }
                    <!-- itens não cancelados -->
                    @for (item of itensVisiveis(mesa.comandaAtiva.itens); track item.id) {
                      <div style="display:flex; justify-content:space-between; align-items:center; padding:2px 0; font-size:12px">
                        <span style="color:#334155; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:120px">
                          {{ item.produtoNome }}
                          @if (item.quantidade > 1) { <span style="color:#94a3b8"> x{{ item.quantidade }}</span> }
                        </span>
                        <span class="item-status-mini" [ngClass]="item.status.toLowerCase()">
                          {{ getItemStatusLabel(item.status) }}
                        </span>
                      </div>
                    }
                    @if (mesa.comandaAtiva.itens.length > 3) {
                      <div style="font-size:11px; color:#94a3b8; margin-top:2px">
                        +{{ mesa.comandaAtiva.itens.length - 3 }} {{ i18n.t('mesas.mais_itens') }}
                      </div>
                    }
                    <div style="font-weight:700; font-size:14px; color:#1a1a2e; margin-top:6px; text-align:right">
                      {{ i18n.formatCurrency(mesa.comandaAtiva.total) }}
                    </div>
                  </div>
                }
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mesa-card { transition: transform 0.2s; }
    .mesa-card:hover { transform: scale(1.02); }

    .resumo-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 12px 20px;
      margin-bottom: 20px;
      flex-wrap: wrap;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    }

    .resumo-kpi {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 12px 4px 4px;
    }

    .kpi-icon {
      width: 36px; height: 36px;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
    }

    .kpi-val {
      font-size: 18px;
      font-weight: 700;
      color: #1e293b;
      line-height: 1.1;
    }

    .kpi-lbl {
      font-size: 11px;
      color: #94a3b8;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }

    .resumo-sep {
      width: 1px;
      height: 36px;
      background: #e2e8f0;
      margin: 0 4px;
    }

    @media (max-width: 768px) {
      .resumo-bar { gap: 4px; padding: 10px 12px; }
      .resumo-kpi { padding: 2px 8px 2px 2px; }
      .kpi-val { font-size: 15px; }
      .resumo-sep { display: none; }
    }

    .item-status-mini {
      font-size: 10px; font-weight: 600; padding: 1px 6px;
      border-radius: 8px; white-space: nowrap; flex-shrink: 0;
      &.pendente   { background:#fff3cd; color:#856404; }
      &.em_preparo { background:#cfe2ff; color:#084298; }
      &.pronto     { background:#d1e7dd; color:#0a3622; }
      &.entregue   { background:#e2e3e5; color:#41464b; }
      &.cancelado  { background:#f8d7da; color:#842029; }
    }
  `]
})
export class MesasComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private router = inject(Router);
  private ws = inject(WebSocketService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);
  private wsSub?: Subscription;
  i18n = inject(I18nService);

  mesas = signal<MesaResponse[]>([]);
  loading = signal(true);

  stats = computed(() => {
    const lista = this.mesas();
    const ocupadas = lista.filter(m => m.status === 'OCUPADA' || m.status === 'FECHANDO').length;
    const livres   = lista.filter(m => m.status === 'LIVRE' && m.ativo !== false).length;
    let pendentes = 0, emPreparo = 0, prontos = 0, faturamentoDia = 0;
    for (const mesa of lista) {
      if (!mesa.comandaAtiva) continue;
      faturamentoDia += mesa.comandaAtiva.total ?? 0;
      for (const item of mesa.comandaAtiva.itens) {
        if (item.status === 'PENDENTE')   pendentes++;
        if (item.status === 'EM_PREPARO') emPreparo++;
        if (item.status === 'PRONTO')     prontos++;
      }
    }
    return { ocupadas, livres, pendentes, emPreparo, prontos, faturamentoDia };
  });

  ngOnInit(): void {
    this.carregarMesas();
    this.wsSub = this.ws.subscribe<MesaResponse[] | string>('/topic/mesas')
      .subscribe(data => {
        if (data === 'atualizar' || typeof data === 'string') {
          this.carregarMesas(); // recarrega do backend com comandaAtiva
        } else if (Array.isArray(data)) {
          this.mesas.set(data as MesaResponse[]);
        }
      });
  }

  ngOnDestroy(): void {
    this.wsSub?.unsubscribe();
  }

  carregarMesas(): void {
    this.loading.set(true);
    this.http.get<MesaResponse[]>(`${environment.apiUrl}/mesas`).subscribe({
      next: data => { this.mesas.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Erro ao carregar mesas', 'Fechar', { duration: 3000 }); }
    });
  }

  abrirComanda(mesa: MesaResponse): void {
    this.router.navigate(['/comanda', mesa.id]);
  }

  isAdmin(): boolean {
    const perfil = this.auth.currentUser()?.perfil;
    return perfil === 'ADMIN' || perfil === 'GERENTE';
  }

  editarMesa(mesa: MesaResponse, event: Event): void {
    event.stopPropagation();
    const ref = this.dialog.open(EditarMesaDialogComponent, { data: mesa, width: '360px' });
    ref.afterClosed().subscribe((result: { capacidade: number; ativo: boolean } | undefined) => {
      if (!result) return;
      this.http.put<MesaResponse>(`${environment.apiUrl}/mesas/${mesa.id}`, result).subscribe({
        next: (updated: MesaResponse) => {
          this.mesas.update((list: MesaResponse[]) => list.map((m: MesaResponse) => m.id === updated.id ? { ...m, ...updated } : m));
          this.snackBar.open('Mesa atualizada com sucesso', 'Fechar', { duration: 3000 });
        },
        error: (err: { error?: { message?: string } }) => {
          const msg = err?.error?.message ?? 'Erro ao atualizar mesa';
          this.snackBar.open(msg, 'Fechar', { duration: 4000 });
        }
      });
    });
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      LIVRE: 'mesas.livre', OCUPADA: 'mesas.ocupada', RESERVADA: 'mesas.reservada',
      LIMPEZA: 'mesas.limpeza', FECHANDO: 'mesas.fechando'
    };
    return this.i18n.t(map[status] ?? status);
  }

  itensVisiveis(itens: import('../../core/models/models').ItemComandaResponse[]): import('../../core/models/models').ItemComandaResponse[] {
    return itens.filter(i => i.status !== 'CANCELADO').slice(0, 3);
  }

  getItemStatusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDENTE: 'Pendente', EM_PREPARO: 'Preparo', PRONTO: 'Pronto',
      ENTREGUE: 'Entregue', CANCELADO: 'Cancelado'
    };
    return map[status] ?? status;
  }
}
