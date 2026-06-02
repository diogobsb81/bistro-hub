import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { WebSocketService } from '../../core/services/websocket.service';
import { AlertaService } from '../../core/services/alerta.service';
import { NotificacaoService } from '../../core/services/notificacao.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule, MatIconModule
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>🍽️ Restaurante</mat-card-title>
          <mat-card-subtitle>Sistema de Comandas</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email">
              <mat-icon matSuffix>email</mat-icon>
            </mat-form-field>
            <mat-form-field class="full-width">
              <mat-label>Senha</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="senha">
              <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit"
                    class="full-width" [disabled]="form.invalid || loading">
              @if (loading) {
                <mat-progress-spinner diameter="20" mode="indeterminate" />
              } @else {
                Entrar
              }
            </button>
          </form>

          <div class="quick-access">
            <span class="quick-label">Acesso rápido (dev)</span>
            <div class="quick-buttons">
              @for (u of quickUsers; track u.email) {
                <button mat-stroked-button (click)="loginRapido(u)" [disabled]="loading">
                  <span class="quick-role">{{ u.role }}</span>
                  {{ u.label }}
                </button>
              }
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
    }
    .login-card { width: 400px; padding: 16px; }
    mat-card-header { margin-bottom: 20px; }
    mat-card-title { font-size: 22px !important; font-weight: 700 !important; }
    .full-width { width: 100%; margin-bottom: 12px; }

    .quick-access {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px dashed #e0e0e0;
    }
    .quick-label {
      font-size: 11px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      font-weight: 600;
    }
    .quick-buttons {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 10px;
    }
    .quick-buttons button {
      font-size: 12px;
      text-align: left;
      justify-content: flex-start;
      padding: 6px 10px;
    }
    .quick-role {
      background: #e3f2fd;
      color: #1976d2;
      border-radius: 4px;
      padding: 1px 5px;
      font-size: 10px;
      font-weight: 700;
      margin-right: 6px;
      text-transform: uppercase;
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private ws = inject(WebSocketService);
  private alertaService = inject(AlertaService);
  private notificacaoService = inject(NotificacaoService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  hidePassword = true;
  loading = false;

  quickUsers = [
    { label: 'Administrador', role: 'ADMIN',    email: 'admin@restaurante.com',   senha: '123456' },
    { label: 'Gerente Silva', role: 'GERENTE',  email: 'gerente@restaurante.com', senha: '123456' },
    { label: 'João Garçom',   role: 'GARÇOM',   email: 'garcom@restaurante.com',  senha: '123456' },
    { label: 'Chef Maria',    role: 'COZINHA',  email: 'cozinha@restaurante.com', senha: '123456' },
  ];

  form: FormGroup = this.fb.group({
    email: ['admin@restaurante.com', [Validators.required, Validators.email]],
    senha: ['123456', Validators.required]
  });

  loginRapido(u: { email: string; senha: string }): void {
    this.form.patchValue({ email: u.email, senha: u.senha });
    this.onSubmit();
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.login(this.form.value).subscribe({
      next: () => {
        this.ws.connect();
        this.alertaService.startListening();
        this.notificacaoService.startListening();
        this.router.navigate(['/mesas']);
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err.error?.message || 'Credenciais inválidas', 'Fechar', { duration: 3000 });
      }
    });
  }
}
