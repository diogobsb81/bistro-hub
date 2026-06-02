import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NgClass } from '@angular/common';
import { environment } from '../../../environments/environment';
import { UsuarioResponse } from '../../core/models/models';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule,
    MatProgressSpinnerModule, MatSnackBarModule, NgClass],
  template: `
    <div class="container-page">
      <h1>👥 Usuários</h1>
      <div style="display:grid; grid-template-columns:1fr 1.5fr; gap:24px; align-items:start">

        <mat-card>
          <mat-card-header>
            <mat-card-title>{{ editandoId() ? 'Editar' : 'Novo Usuário' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="salvar()">
              <mat-form-field class="fw">
                <mat-label>Nome</mat-label>
                <input matInput formControlName="nome">
              </mat-form-field>
              <mat-form-field class="fw">
                <mat-label>Email</mat-label>
                <input matInput type="email" formControlName="email">
              </mat-form-field>
              <mat-form-field class="fw">
                <mat-label>Senha {{ editandoId() ? '(deixe em branco para manter)' : '' }}</mat-label>
                <input matInput type="password" formControlName="senha">
              </mat-form-field>
              <mat-form-field class="fw">
                <mat-label>Perfil</mat-label>
                <mat-select formControlName="perfil">
                  <mat-option value="ADMIN">Admin</mat-option>
                  <mat-option value="GERENTE">Gerente</mat-option>
                  <mat-option value="GARCOM">Garçom</mat-option>
                  <mat-option value="COZINHA">Cozinha</mat-option>
                  <mat-option value="CAIXA">Caixa</mat-option>
                </mat-select>
              </mat-form-field>
              <div style="display:flex; gap:8px">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid" class="fw">
                  {{ editandoId() ? 'Salvar' : 'Criar' }}
                </button>
                @if (editandoId()) {
                  <button mat-button type="button" (click)="cancelar()">Cancelar</button>
                }
              </div>
            </form>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-header><mat-card-title>Usuários ({{ usuarios().length }})</mat-card-title></mat-card-header>
          <mat-card-content>
            @if (loading()) {
              <div style="text-align:center;padding:32px"><mat-progress-spinner mode="indeterminate"/></div>
            } @else {
              @for (u of usuarios(); track u.id) {
                <div class="user-row" [ngClass]="{'inativo': !u.ativo}">
                  <div>
                    <strong>{{ u.nome }}</strong>
                    <span class="perfil-badge">{{ u.perfil }}</span>
                    <br><small style="color:#666">{{ u.email }}</small>
                  </div>
                  <div style="display:flex; align-items:center; gap:4px">
                    <mat-slide-toggle [checked]="u.ativo" (change)="alternarAtivo(u)" color="primary"/>
                    <button mat-icon-button color="primary" (click)="editar(u)"><mat-icon>edit</mat-icon></button>
                  </div>
                </div>
              }
            }
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .fw { width:100%; margin-bottom:12px; }
    .user-row { display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #eee; }
    .user-row.inativo { opacity:0.5; }
    .perfil-badge { background:#e3f2fd; color:#1976d2; padding:2px 8px; border-radius:12px; font-size:11px; margin-left:8px; }
  `]
})
export class UsuariosComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  usuarios = signal<UsuarioResponse[]>([]);
  loading = signal(true);
  editandoId = signal<number | null>(null);

  form: FormGroup = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    senha: [''],
    perfil: [null, Validators.required],
    ativo: [true]
  });

  ngOnInit() { this.carregar(); }

  carregar() {
    this.loading.set(true);
    this.http.get<UsuarioResponse[]>(`${environment.apiUrl}/admin/usuarios`).subscribe({
      next: d => { this.usuarios.set(d); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Erro ao carregar', 'Fechar', { duration: 3000 }); }
    });
  }

  salvar() {
    if (this.form.invalid) return;
    const dados = this.form.value;
    const req = this.editandoId()
      ? this.http.put<UsuarioResponse>(`${environment.apiUrl}/admin/usuarios/${this.editandoId()}`, dados)
      : this.http.post<UsuarioResponse>(`${environment.apiUrl}/admin/usuarios`, dados);
    req.subscribe({
      next: () => { this.snackBar.open('Salvo!', 'OK', { duration: 2000 }); this.cancelar(); this.carregar(); },
      error: (e) => this.snackBar.open(e.error?.message || 'Erro ao salvar', 'Fechar', { duration: 3000 })
    });
  }

  editar(u: UsuarioResponse) {
    this.editandoId.set(u.id);
    this.form.patchValue({ nome: u.nome, email: u.email, senha: '', perfil: u.perfil, ativo: u.ativo });
  }

  cancelar() { this.editandoId.set(null); this.form.reset({ ativo: true }); }

  alternarAtivo(u: UsuarioResponse) {
    this.http.patch(`${environment.apiUrl}/admin/usuarios/${u.id}/ativo`, {}).subscribe({
      next: () => this.carregar(),
      error: () => this.snackBar.open('Erro', 'Fechar', { duration: 3000 })
    });
  }
}
