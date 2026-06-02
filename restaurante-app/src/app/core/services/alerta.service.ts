import { Injectable, signal, inject, OnDestroy } from '@angular/core';
import { WebSocketService } from './websocket.service';
import { AlertaEstoqueResponse } from '../models/models';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AlertaService {
  private ws = inject(WebSocketService);
  count = signal<number>(0);
  private sub?: Subscription;

  startListening(): void {
    this.sub = this.ws.subscribe<AlertaEstoqueResponse>('/topic/alertas')
      .subscribe(() => {
        this.count.update(n => n + 1);
      });
  }

  resetCount(): void {
    this.count.set(0);
  }

  stopListening(): void {
    this.sub?.unsubscribe();
  }
}
