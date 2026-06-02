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
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { NgClass } from '@angular/common';
import { AlertaService } from '../../core/services/alerta.service';
import { environment } from '../../../environments/environment';
import { IngredienteResponse, AlertaEstoqueResponse, EntradaEstoqueRequest } from '../../core/models/models';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatTableModule, MatProgressBarModule,
    MatChipsModule, MatProgressSpinnerModule, MatSnackBarModule, MatTabsModule, NgClass
  ],
  template: `
    <div class="container-page">
      <h1>📦 Estoque</h1>

      <mat-tab-group>
        <mat-tab label="Ingredientes">
          @if (loading()) {
            <div style="text-align:center;margin:32px"><mat-progress-spinner mode="indeterminate" /></div>
          } @else {
            <div style="padding:16px">
              <table mat-table [dataSource]="ingredientes()" style="width:100%">
                <ng-container matColumnDef="nome">
                  <th mat-header-cell *matHeaderCellDef>Ingrediente</th>
                  <td mat-cell *matCellDef="let i">{{ i.nome }}</td>
                </ng-container>
                <ng-container matColumnDef="estoque">
                  <th mat-header-cell *matHeaderCellDef>Estoque Atual</th>
                  <td mat-cell *matCellDef="let i">
                    {{ i.estoqueAtual }} {{ i.unidadeMedida }}
                    <mat-progress-bar
                      [value]="(i.estoqueAtual / i.estoqueMinimo) * 100"
                      [color]="i.estaCritico ? 'warn' : i.estaBaixo ? 'accent' : 'primary'"
                      style="margin-top:4px">
                    </mat-progress-bar>
                  </td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let i">
                    @if (i.estaCritico) {
                      <span class="status-badge critico">⚠️ Crítico</span>
                    } @else if (i.estaBaixo) {
                      <span class="status-badge baixo">⬇️ Baixo</span>
                    } @else {
                      <span class="status-badge ok">✅ OK</span>
                    }
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"
                    [ngClass]="{'row-critico': row.estaCritico, 'row-baixo': row.estaBaixo}"></tr>
              </table>
            </div>
          }
        </mat-tab>

        <mat-tab label="Entrada de Estoque">
          <div style="padding:16px;max-width:400px">
            <form [formGroup]="entradaForm" (ngSubmit)="registrarEntrada()">
              <mat-form-field class="full-width">
                <mat-label>Ingrediente</mat-label>
                <mat-select formControlName="ingredienteId">
                  @for (ing of ingredientes(); track ing.id) {
                    <mat-option [value]="ing.id">{{ ing.nome }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-form-field class="full-width">
                <mat-label>Quantidade</mat-label>
                <input matInput type="number" formControlName="quantidade" min="0.01" step="0.01">
              </mat-form-field>
              <mat-form-field class="full-width">
                <mat-label>Observação</mat-label>
                <input matInput formControlName="observacao">
              </mat-form-field>
              <button mat-raised-button color="primary" type="submit"
                      [disabled]="entradaForm.invalid" class="full-width">
                <mat-icon>add_box</mat-icon> Registrar Entrada
              </button>
            </form>
          </div>
        </mat-tab>

        <mat-tab [label]="'Alertas (' + alertas().length + ')'">
          <div style="padding:16px">
            @if (alertas().length === 0) {
              <p style="text-align:center;color:#4caf50;margin-top:32px">
                ✅ Nenhum alerta de estoque
              </p>
            }
            @for (alerta of alertas(); track alerta.id) {
              <mat-card style="margin-bottom:12px;border-left:4px solid #f44336">
                <mat-card-content>
                  <strong>{{ alerta.ingredienteNome }}</strong>
                  <p>Estoque: {{ alerta.estoqueAtual }} · Alerta em: {{ alerta.estoqueAlerta }}</p>
                  <p style="color:#999;font-size:12px">{{ alerta.criadoEm }}</p>
                </mat-card-content>
                <mat-card-actions>
                  <button mat-button color="primary" (click)="resolverAlerta(alerta.id)">
                    <mat-icon>check</mat-icon> Resolver
                  </button>
                </mat-card-actions>
              </mat-card>
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 12px; }
    .status-badge {
      padding: 2px 8px; border-radius: 8px; font-size: 12px;
      &.ok { background: #e8f5e9; color: #2e7d32; }
      &.baixo { background: #fff3e0; color: #e65100; }
      &.critico { background: #ffebee; color: #c62828; }
    }
    .row-critico { background: #ffebee !important; }
    .row-baixo { background: #fff3e0 !important; }
  `]
})
export class EstoqueComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  alertaService = inject(AlertaService);

  ingredientes = signal<IngredienteResponse[]>([]);
  alertas = signal<AlertaEstoqueResponse[]>([]);
  loading = signal(true);
  displayedColumns = ['nome', 'estoque', 'status'];

  entradaForm: FormGroup = this.fb.group({
    ingredienteId: [null, Validators.required],
    quantidade: [null, [Validators.required, Validators.min(0.01)]],
    observacao: ['']
  });

  ngOnInit(): void {
    this.carregarDados();
    this.alertaService.resetCount();
  }

  carregarDados(): void {
    this.loading.set(true);
    this.http.get<IngredienteResponse[]>(`${environment.apiUrl}/estoque/ingredientes`).subscribe(
      data => { this.ingredientes.set(data); this.loading.set(false); }
    );
    this.http.get<AlertaEstoqueResponse[]>(`${environment.apiUrl}/estoque/alertas`).subscribe(
      data => this.alertas.set(data)
    );
  }

  registrarEntrada(): void {
    const req: EntradaEstoqueRequest = this.entradaForm.value;
    this.http.post(`${environment.apiUrl}/estoque/entrada`, req).subscribe({
      next: () => {
        this.snackBar.open('Entrada registrada!', 'OK', { duration: 2000 });
        this.entradaForm.reset();
        this.carregarDados();
      },
      error: () => this.snackBar.open('Erro ao registrar entrada', 'Fechar', { duration: 3000 })
    });
  }

  resolverAlerta(id: number): void {
    this.http.put(`${environment.apiUrl}/estoque/alertas/${id}/resolver`, {}).subscribe({
      next: () => {
        this.snackBar.open('Alerta resolvido!', 'OK', { duration: 2000 });
        this.carregarDados();
      },
      error: () => this.snackBar.open('Erro ao resolver alerta', 'Fechar', { duration: 3000 })
    });
  }
}
