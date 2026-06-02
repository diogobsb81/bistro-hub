import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { NgClass } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { AlertaService } from './core/services/alerta.service';
import { WebSocketService } from './core/services/websocket.service';
import { I18nService, LOCALES, Locale } from './core/services/i18n.service';
import { NotificacaoService } from './core/services/notificacao.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive, NgClass,
    MatToolbarModule, MatButtonModule, MatIconModule,
    MatBadgeModule, MatTooltipModule, MatMenuModule, MatDividerModule
  ],
  template: `
    @if (auth.isAuthenticated()) {
      <mat-toolbar class="app-navbar">

        <!-- Brand -->
        <span class="brand">🍽️ <span class="brand-text">Restaurante</span></span>
        <span class="spacer"></span>

        <!-- Desktop nav links -->
        <nav class="desktop-nav">
          <a mat-button routerLink="/mesas" routerLinkActive="active-link"
             (click)="notificacaoService.resetProntos()">
            <mat-icon
              [matBadge]="notificacaoService.prontosPendentes() > 0 ? notificacaoService.prontosPendentes().toString() : null"
              matBadgeColor="accent"
              matBadgeSize="small">table_restaurant</mat-icon>
            <span>{{ i18n.t('nav.mesas') }}</span>
          </a>
          <a mat-button routerLink="/cozinha" routerLinkActive="active-link">
            <mat-icon>restaurant</mat-icon>
            <span>{{ i18n.t('nav.cozinha') }}</span>
          </a>
          @if (isAdmin()) {
            <a mat-button routerLink="/admin" routerLinkActive="active-link">
              <mat-icon>menu_book</mat-icon>
              <span>{{ i18n.t('nav.produtos') }}</span>
            </a>
            <a mat-button routerLink="/usuarios" routerLinkActive="active-link">
              <mat-icon>group</mat-icon>
              <span>{{ i18n.t('nav.usuarios') }}</span>
            </a>
            <a mat-button routerLink="/historico" routerLinkActive="active-link">
              <mat-icon>history</mat-icon>
              <span>{{ i18n.t('nav.historico') }}</span>
            </a>
            <a mat-button routerLink="/relatorios" routerLinkActive="active-link">
              <mat-icon>bar_chart</mat-icon>
              <span>{{ i18n.t('nav.relatorios') }}</span>
            </a>
          }
        </nav>

        <!-- Idioma (desktop) -->
        <button mat-button [matMenuTriggerFor]="langMenu" class="lang-btn desktop-nav">
          {{ currentLocale().flag }} {{ currentLocale().code.toUpperCase() }}
          <mat-icon>arrow_drop_down</mat-icon>
        </button>

        <!-- Usuário (desktop) -->
        <span class="user-info desktop-nav">{{ auth.currentUser()?.nome }}</span>

        <!-- Logout (desktop) -->
        <button mat-icon-button (click)="logout()" [matTooltip]="i18n.t('nav.sair')"
                class="desktop-nav logout-btn">
          <mat-icon>logout</mat-icon>
        </button>

        <!-- Hamburguer (mobile) -->
        <button mat-icon-button class="mobile-menu-btn" [matMenuTriggerFor]="mobileMenu">
          <mat-icon>menu</mat-icon>
        </button>

        <!-- Menu idioma -->
        <mat-menu #langMenu="matMenu">
          @for (loc of locales; track loc.code) {
            <button mat-menu-item (click)="setLocale(loc.code)">
              {{ loc.flag }} {{ loc.label }} ({{ loc.currencyCode }})
            </button>
          }
        </mat-menu>

        <!-- Menu mobile -->
        <mat-menu #mobileMenu="matMenu" class="mobile-nav-menu">
          <div class="mobile-user-header">
            <mat-icon>account_circle</mat-icon>
            <div>
              <div class="mobile-user-name">{{ auth.currentUser()?.nome }}</div>
              <div class="mobile-user-role">{{ auth.currentUser()?.perfil }}</div>
            </div>
          </div>
          <mat-divider />
          <a mat-menu-item routerLink="/mesas" (click)="notificacaoService.resetProntos()">
            <mat-icon
              [matBadge]="notificacaoService.prontosPendentes() > 0 ? notificacaoService.prontosPendentes().toString() : null"
              matBadgeColor="accent" matBadgeSize="small">table_restaurant</mat-icon>
            {{ i18n.t('nav.mesas') }}
          </a>
          <a mat-menu-item routerLink="/cozinha">
            <mat-icon>restaurant</mat-icon> {{ i18n.t('nav.cozinha') }}
          </a>
          @if (isAdmin()) {
            <mat-divider />
            <a mat-menu-item routerLink="/admin">
              <mat-icon>menu_book</mat-icon> {{ i18n.t('nav.produtos') }}
            </a>
            <a mat-menu-item routerLink="/usuarios">
              <mat-icon>group</mat-icon> {{ i18n.t('nav.usuarios') }}
            </a>
            <a mat-menu-item routerLink="/historico">
              <mat-icon>history</mat-icon> {{ i18n.t('nav.historico') }}
            </a>
            <a mat-menu-item routerLink="/relatorios">
              <mat-icon>bar_chart</mat-icon> {{ i18n.t('nav.relatorios') }}
            </a>
          }
          <mat-divider />
          <!-- Idioma no mobile -->
          <button mat-menu-item [matMenuTriggerFor]="langMenuMobile">
            <mat-icon>language</mat-icon>
            {{ currentLocale().flag }} {{ currentLocale().label }}
          </button>
          <mat-divider />
          <button mat-menu-item (click)="logout()" style="color:#ef4444">
            <mat-icon style="color:#ef4444">logout</mat-icon> {{ i18n.t('nav.sair') }}
          </button>
        </mat-menu>

        <mat-menu #langMenuMobile="matMenu">
          @for (loc of locales; track loc.code) {
            <button mat-menu-item (click)="setLocale(loc.code)">
              {{ loc.flag }} {{ loc.label }} ({{ loc.currencyCode }})
            </button>
          }
        </mat-menu>

      </mat-toolbar>
    }
    <router-outlet />
  `,
  styles: [`
    .spacer { flex: 1 1 auto; }
    mat-toolbar { position: sticky; top: 0; z-index: 1000; }

    .brand-text { margin-left: 4px; }

    .lang-btn {
      min-width: auto;
      padding: 0 6px;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 2px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    .logout-btn { color: rgba(255,255,255,0.7) !important; }

    /* Mobile: esconde nav desktop, mostra hamburguer */
    .mobile-menu-btn { display: none !important; color: white !important; }

    @media (max-width: 768px) {
      .desktop-nav { display: none !important; }
      .mobile-menu-btn { display: inline-flex !important; }
      .brand-text { display: none; }
    }

    /* Cabeçalho do menu mobile */
    ::ng-deep .mobile-nav-menu .mobile-user-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      mat-icon { font-size: 36px; width: 36px; height: 36px; color: #64748b; }
    }
    ::ng-deep .mobile-nav-menu .mobile-user-name {
      font-weight: 600;
      font-size: 14px;
      color: #1e293b;
    }
    ::ng-deep .mobile-nav-menu .mobile-user-role {
      font-size: 11px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  alertaService = inject(AlertaService);
  notificacaoService = inject(NotificacaoService);
  i18n = inject(I18nService);
  private ws = inject(WebSocketService);
  private router = inject(Router);

  locales = LOCALES;
  currentLocale = this.i18n.currentConfig;

  ngOnInit() {
    if (this.auth.isAuthenticated()) {
      this.ws.connect();
      this.alertaService.startListening();
      this.notificacaoService.startListening();
    }
  }

  ngOnDestroy() {
    this.ws.disconnect();
    this.notificacaoService.stopListening();
  }

  isAdmin(): boolean {
    const perfil = this.auth.currentUser()?.perfil;
    return perfil === 'ADMIN' || perfil === 'GERENTE';
  }

  setLocale(code: Locale): void { this.i18n.setLocale(code); }

  logout() {
    this.auth.logout();
    this.ws.disconnect();
    this.router.navigate(['/login']);
  }
}
