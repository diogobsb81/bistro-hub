import { Injectable, inject } from '@angular/core';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Subject, Observable, ReplaySubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private client!: Client;
  private auth = inject(AuthService);
  private subscriptions: StompSubscription[] = [];

  // emite (e replay) quando a conexão estiver pronta
  private connected$ = new ReplaySubject<void>(1);

  connect(): void {
    this.connected$ = new ReplaySubject<void>(1);
    this.client = new Client({
      webSocketFactory: () => new SockJS(environment.wsUrl),
      connectHeaders: { Authorization: `Bearer ${this.auth.getToken()}` },
      reconnectDelay: 5000,
      onConnect: () => {
        console.log('WebSocket conectado');
        this.connected$.next();
      },
      onDisconnect: () => console.log('WebSocket desconectado'),
      onStompError: (frame) => console.error('Erro STOMP', frame)
    });
    this.client.activate();
  }

  disconnect(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.subscriptions = [];
    if (this.client?.active) {
      this.client.deactivate();
    }
  }

  subscribe<T>(destination: string): Observable<T> {
    const subject = new Subject<T>();
    // aguarda a conexão antes de fazer o subscribe STOMP
    this.connected$.subscribe(() => {
      const sub = this.client.subscribe(destination, (msg: IMessage) => {
        try {
          subject.next(JSON.parse(msg.body) as T);
        } catch {
          // mensagem não é JSON — repassa como string
          subject.next(msg.body as unknown as T);
        }
      });
      this.subscriptions.push(sub);
    });
    return subject.asObservable();
  }

  isConnected(): boolean {
    return this.client?.active ?? false;
  }
}
