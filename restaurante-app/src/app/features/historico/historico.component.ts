import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { environment } from '../../../environments/environment';
import { ComandaResponse } from '../../core/models/models';

@Component({
  selector: 'app-historico',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatChipsModule, MatExpansionModule, CurrencyPipe, DatePipe, NgClass],
  template: `
    <div class="container-page">
      <h1>📋 Histórico de Comandas</h1>

      @if (loading()) {
        <div style="text-align:center;margin-top:64px"><mat-progress-spinner mode="indeterminate"/></div>
      } @else {
        <mat-accordion>
          @for (c of comandas(); track c.id) {
            <mat-expansion-panel>
              <mat-expansion-panel-header>
                <mat-panel-title>
                  Mesa {{ c.mesaNumero }}
                  @if (c.nomeCliente) { <span style="color:#666; margin-left:8px">· {{ c.nomeCliente }}</span> }
                </mat-panel-title>
                <mat-panel-description>
                  {{ c.aberturaEm | date:'dd/MM/yyyy HH:mm' }} ·
                  <strong style="color:#1976d2; margin-left:4px">{{ c.total | currency:'BRL' }}</strong>
                  <span class="status-chip" [ngClass]="c.status.toLowerCase()" style="margin-left:8px">{{ c.status }}</span>
                </mat-panel-description>
              </mat-expansion-panel-header>
              <div>
                <p style="color:#666; font-size:13px">Garçom: {{ c.garcomNome }}</p>
                @for (item of c.itens; track item.id) {
                  <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid #f0f0f0">
                    <span>{{ item.produtoNome }} x{{ item.quantidade }}</span>
                    <span>{{ item.subtotal | currency:'BRL' }}</span>
                  </div>
                }
              </div>
            </mat-expansion-panel>
          }
        </mat-accordion>

        @if (comandas().length === 0) {
          <mat-card style="text-align:center; padding:32px; margin-top:16px">
            <mat-icon style="font-size:64px; color:#ccc">history</mat-icon>
            <p>Nenhuma comanda no histórico</p>
          </mat-card>
        }

        @if (temMais()) {
          <div style="text-align:center; margin-top:16px">
            <button mat-stroked-button (click)="carregarMais()">Carregar mais</button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .status-chip { padding:2px 8px; border-radius:12px; font-size:11px; color:white;
      &.fechada { background:#4caf50; } &.cancelada { background:#f44336; } &.fechando { background:#ff9800; } }
  `]
})
export class HistoricoComponent implements OnInit {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  comandas = signal<ComandaResponse[]>([]);
  loading = signal(true);
  page = 0;
  temMais = signal(false);

  ngOnInit() { this.carregar(); }

  carregar() {
    this.loading.set(true);
    this.http.get<ComandaResponse[]>(`${environment.apiUrl}/comandas/historico?page=0`).subscribe({
      next: d => { this.comandas.set(d); this.temMais.set(d.length === 20); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Erro ao carregar histórico', 'Fechar', { duration: 3000 }); }
    });
  }

  carregarMais() {
    this.page++;
    this.http.get<ComandaResponse[]>(`${environment.apiUrl}/comandas/historico?page=${this.page}`).subscribe({
      next: d => { this.comandas.update(list => [...list, ...d]); this.temMais.set(d.length === 20); }
    });
  }
}
