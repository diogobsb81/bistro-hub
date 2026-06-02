import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  { path: 'mesas', loadComponent: () => import('./features/mesas/mesas.component').then(m => m.MesasComponent), canActivate: [authGuard] },
  { path: 'comanda/:mesaId', loadComponent: () => import('./features/comanda/comanda.component').then(m => m.ComandaComponent), canActivate: [authGuard] },
  { path: 'cozinha', loadComponent: () => import('./features/cozinha/cozinha.component').then(m => m.CozinhaComponent), canActivate: [authGuard] },
  { path: 'estoque', loadComponent: () => import('./features/estoque/estoque.component').then(m => m.EstoqueComponent), canActivate: [authGuard] },
  { path: 'admin', loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent), canActivate: [authGuard] },
  { path: 'usuarios', loadComponent: () => import('./features/usuarios/usuarios.component').then(m => m.UsuariosComponent), canActivate: [authGuard] },
  { path: 'historico', loadComponent: () => import('./features/historico/historico.component').then(m => m.HistoricoComponent), canActivate: [authGuard] },
  { path: 'relatorios', loadComponent: () => import('./features/relatorios/relatorios.component').then(m => m.RelatoriosComponent), canActivate: [authGuard] },
  { path: '', redirectTo: '/mesas', pathMatch: 'full' },
  { path: '**', redirectTo: '/mesas' }
];
