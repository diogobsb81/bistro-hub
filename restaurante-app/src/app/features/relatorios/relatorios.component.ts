import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { RelatorioResponse } from '../../core/models/models';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatTableModule, CurrencyPipe, DatePipe],
  template: `
    <div class="container-page">
      <h1>📊 Relatórios</h1>

      <mat-card style="margin-bottom:24px">
        <mat-card-content>
          <div style="display:flex; gap:16px; align-items:center; flex-wrap:wrap">
            <mat-form-field>
              <mat-label>Data início</mat-label>
              <input matInput type="date" [(ngModel)]="inicio">
            </mat-form-field>
            <mat-form-field>
              <mat-label>Data fim</mat-label>
              <input matInput type="date" [(ngModel)]="fim">
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="gerar()" [disabled]="!inicio || !fim || loading()">
              @if (loading()) { <mat-progress-spinner diameter="18" mode="indeterminate"/> }
              @else { <mat-icon>search</mat-icon> Gerar }
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      @if (relatorio()) {
        <div class="kpi-grid">
          <mat-card class="kpi-card">
            <mat-card-content>
              <div class="kpi-label">Faturamento</div>
              <div class="kpi-value">{{ relatorio()!.faturamentoTotal | currency:'BRL' }}</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="kpi-card">
            <mat-card-content>
              <div class="kpi-label">Comandas</div>
              <div class="kpi-value">{{ relatorio()!.totalComandas }}</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="kpi-card">
            <mat-card-content>
              <div class="kpi-label">Itens Vendidos</div>
              <div class="kpi-value">{{ relatorio()!.totalItensVendidos }}</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="kpi-card">
            <mat-card-content>
              <div class="kpi-label">Ticket Médio</div>
              <div class="kpi-value">{{ relatorio()!.ticketMedio | currency:'BRL' }}</div>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="tabelas-grid">
          <mat-card>
            <mat-card-header><mat-card-title>Produtos Mais Vendidos</mat-card-title></mat-card-header>
            <mat-card-content>
              <table mat-table [dataSource]="relatorio()!.produtosMaisVendidos" style="width:100%">
                <ng-container matColumnDef="nome">
                  <th mat-header-cell *matHeaderCellDef>Produto</th>
                  <td mat-cell *matCellDef="let r">{{ r.nome }}</td>
                </ng-container>
                <ng-container matColumnDef="quantidade">
                  <th mat-header-cell *matHeaderCellDef>Qtd</th>
                  <td mat-cell *matCellDef="let r">{{ r.quantidade }}</td>
                </ng-container>
                <ng-container matColumnDef="total">
                  <th mat-header-cell *matHeaderCellDef>Total</th>
                  <td mat-cell *matCellDef="let r">{{ r.total | currency:'BRL' }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="['nome','quantidade','total']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['nome','quantidade','total']"></tr>
              </table>
            </mat-card-content>
          </mat-card>

          <mat-card>
            <mat-card-header><mat-card-title>Faturamento por Dia</mat-card-title></mat-card-header>
            <mat-card-content>
              <table mat-table [dataSource]="relatorio()!.faturamentoPorDia" style="width:100%">
                <ng-container matColumnDef="data">
                  <th mat-header-cell *matHeaderCellDef>Data</th>
                  <td mat-cell *matCellDef="let r">{{ r.data }}</td>
                </ng-container>
                <ng-container matColumnDef="comandas">
                  <th mat-header-cell *matHeaderCellDef>Comandas</th>
                  <td mat-cell *matCellDef="let r">{{ r.comandas }}</td>
                </ng-container>
                <ng-container matColumnDef="total">
                  <th mat-header-cell *matHeaderCellDef>Total</th>
                  <td mat-cell *matCellDef="let r">{{ r.total | currency:'BRL' }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="['data','comandas','total']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['data','comandas','total']"></tr>
              </table>
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .kpi-card { text-align:center; }
    .kpi-label { color:#666; font-size:13px; margin-bottom:4px; }
    .kpi-value { font-size:24px; font-weight:700; color:#1976d2; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .tabelas-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    @media (max-width: 768px) {
      .kpi-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
        margin-bottom: 16px;
      }
      .kpi-value { font-size: 18px; }
      .tabelas-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }
  `]
})
export class RelatoriosComponent {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  relatorio = signal<RelatorioResponse | null>(null);
  loading = signal(false);
  inicio = new Date().toISOString().split('T')[0];
  fim = new Date().toISOString().split('T')[0];

  gerar() {
    this.loading.set(true);
    this.http.get<RelatorioResponse>(`${environment.apiUrl}/admin/relatorios?inicio=${this.inicio}&fim=${this.fim}`).subscribe({
      next: d => { this.relatorio.set(d); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Erro ao gerar relatório', 'Fechar', { duration: 3000 }); }
    });
  }
}
