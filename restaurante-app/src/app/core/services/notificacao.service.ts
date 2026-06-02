import { Injectable, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WebSocketService } from './websocket.service';
import { AuthService } from './auth.service';
import { ItemCozinhaResponse } from '../models/models';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private ws = inject(WebSocketService);
  private snackBar = inject(MatSnackBar);
  private auth = inject(AuthService);
  private sub?: Subscription;

  // contagem de itens prontos não vistos (para badge no navbar)
  prontosPendentes = signal<number>(0);

  startListening(): void {
    if (this.sub) return; // já escutando

    this.pedirPermissao();

    this.sub = this.ws.subscribe<ItemCozinhaResponse | string>('/topic/cozinha')
      .subscribe(data => {
        if (typeof data === 'string') return;
        const item = data as ItemCozinhaResponse;
        if (item.status === 'PRONTO') {
          this.notificarPronto(item);
        }
      });
  }

  stopListening(): void {
    this.sub?.unsubscribe();
    this.sub = undefined;
  }

  resetProntos(): void {
    this.prontosPendentes.set(0);
  }

  private notificarPronto(item: ItemCozinhaResponse): void {
    const perfil = this.auth.currentUser()?.perfil;
    // cozinha não precisa ser notificada — ela é quem muda o status
    if (perfil === 'COZINHA') return;

    const msg = `✅ Mesa ${item.mesaNumero} — ${item.produtoNome} está pronto!`;

    // 1. snackbar inline
    this.snackBar.open(msg, 'Ver', {
      duration: 6000,
      panelClass: ['snack-pronto'],
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });

    // 2. badge counter
    this.prontosPendentes.update(n => n + 1);

    // 3. Browser Notification (aparece mesmo com app em segundo plano)
    this.enviarBrowserNotification(item);

    // 4. som suave
    this.tocarSom();
  }

  private pedirPermissao(): void {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  private enviarBrowserNotification(item: ItemCozinhaResponse): void {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const n = new Notification('Pedido Pronto 🍽️', {
      body: `Mesa ${item.mesaNumero} — ${item.produtoNome} x${item.quantidade}`,
      icon: '/favicon.ico',
      tag: `pronto-${item.id}`,   // evita duplicatas
      requireInteraction: false
    });

    // fecha automaticamente após 5s
    setTimeout(() => n.close(), 5000);
  }

  private tocarSom(): void {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      // dois bips curtos — diferente do som da cozinha
      osc.frequency.setValueAtTime(523, ctx.currentTime);       // C5
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.12); // E5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    } catch { /* ignora se AudioContext não disponível */ }
  }
}
