import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import {
  CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem
} from '@angular/cdk/drag-drop';
import { environment } from '../../../environments/environment';
import { ItemCozinhaResponse } from '../../core/models/models';
import { WebSocketService } from '../../core/services/websocket.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-cozinha',
  standalone: true,
  imports: [
    MatCardModule, MatIconModule, MatProgressSpinnerModule,
    MatSnackBarModule, DatePipe, DragDropModule
  ],
  template: `
    <div class="kds-page">
      <h1>{{ i18n.t('cozinha.titulo') }}</h1>

      @if (loading()) {
        <div class="center"><mat-progress-spinner mode="indeterminate" /></div>
      } @else {
        <div class="kds-board">

          <!-- PENDENTES -->
          <div class="kds-column">
            <div class="kds-column-header pendente">
              <mat-icon>hourglass_empty</mat-icon>
              {{ i18n.t('cozinha.pendentes') }} <span class="badge">{{ pendentes().length }}</span>
            </div>
            <div class="kds-drop-zone" cdkDropList id="pendentes"
                 [cdkDropListData]="pendentes()"
                 [cdkDropListConnectedTo]="['emPreparo']"
                 (cdkDropListDropped)="onDrop($event)">
              @for (item of pendentes(); track item.id) {
                <div class="kds-card pendente-card" cdkDrag>
                  <div class="kds-card-status-bar pendente"></div>
                  <div class="kds-card-content">
                    <div class="kds-card-header">
                      <span class="kds-card-title">{{ item.produtoNome }}</span>
                      <span class="kds-card-qty">×{{ item.quantidade }}</span>
                    </div>
                    <div class="kds-card-meta">
                      <mat-icon class="meta-icon">table_restaurant</mat-icon>
                      Mesa {{ item.mesaNumero }}
                      <span class="kds-card-time">{{ item.criadoEm | date:'HH:mm' }}</span>
                    </div>
                    @if (item.observacao) {
                      <div class="kds-card-obs">📝 {{ item.observacao }}</div>
                    }
                  </div>
                  <div *cdkDragPlaceholder class="kds-drag-placeholder"></div>
                </div>
              }
              @if (pendentes().length === 0) {
                <div class="kds-empty">{{ i18n.t('cozinha.nenhum') }}</div>
              }
            </div>
          </div>

          <!-- EM PREPARO -->
          <div class="kds-column">
            <div class="kds-column-header em-preparo">
              <mat-icon>restaurant</mat-icon>
              {{ i18n.t('cozinha.em_preparo') }} <span class="badge">{{ emPreparo().length }}</span>
            </div>
            <div class="kds-drop-zone" cdkDropList id="emPreparo"
                 [cdkDropListData]="emPreparo()"
                 [cdkDropListConnectedTo]="['pendentes', 'prontos']"
                 (cdkDropListDropped)="onDrop($event)">
              @for (item of emPreparo(); track item.id) {
                <div class="kds-card em-preparo-card" cdkDrag>
                  <div class="kds-card-status-bar em-preparo"></div>
                  <div class="kds-card-content">
                    <div class="kds-card-header">
                      <span class="kds-card-title">{{ item.produtoNome }}</span>
                      <span class="kds-card-qty">×{{ item.quantidade }}</span>
                    </div>
                    <div class="kds-card-meta">
                      <mat-icon class="meta-icon">table_restaurant</mat-icon>
                      {{ i18n.t('cozinha.mesa') }} {{ item.mesaNumero }}
                    </div>
                    @if (item.observacao) {
                      <div class="kds-card-obs">📝 {{ item.observacao }}</div>
                    }
                  </div>
                  <div *cdkDragPlaceholder class="kds-drag-placeholder"></div>
                </div>
              }
              @if (emPreparo().length === 0) {
                <div class="kds-empty">{{ i18n.t('cozinha.nenhum_preparo') }}</div>
              }
            </div>
          </div>

          <!-- PRONTOS -->
          <div class="kds-column">
            <div class="kds-column-header pronto">
              <mat-icon>check_circle</mat-icon>
              {{ i18n.t('cozinha.prontos') }} <span class="badge">{{ prontos().length }}</span>
            </div>
            <div class="kds-drop-zone" cdkDropList id="prontos"
                 [cdkDropListData]="prontos()"
                 [cdkDropListConnectedTo]="['emPreparo']"
                 (cdkDropListDropped)="onDrop($event)">
              @for (item of prontos(); track item.id) {
                <div class="kds-card pronto-card" cdkDrag>
                  <div class="kds-card-status-bar pronto"></div>
                  <div class="kds-card-content">
                    <div class="kds-card-header">
                      <span class="kds-card-title">{{ item.produtoNome }}</span>
                      <span class="kds-card-qty">×{{ item.quantidade }}</span>
                    </div>
                    <div class="kds-card-meta">
                      <mat-icon class="meta-icon">table_restaurant</mat-icon>
                      {{ i18n.t('cozinha.mesa') }} {{ item.mesaNumero }}
                      <mat-icon class="meta-icon" style="margin-left:6px;color:#16a34a">check_circle</mat-icon>
                    </div>
                    @if (item.observacao) {
                      <div class="kds-card-obs">📝 {{ item.observacao }}</div>
                    }
                  </div>
                  <div *cdkDragPlaceholder class="kds-drag-placeholder"></div>
                </div>
              }
              @if (prontos().length === 0) {
                <div class="kds-empty">{{ i18n.t('cozinha.nenhum_pronto') }}</div>
              }
            </div>
          </div>

        </div>
      }
    </div>
  `,
  styles: [`
    .kds-page {
      padding: 16px;
      height: calc(100vh - 60px);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    h1 { margin: 0 0 12px; font-size: 20px; }
    .center { display: flex; justify-content: center; margin-top: 64px; }

    .kds-board {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
      flex: 1;
      min-height: 0;
    }

    .kds-column {
      display: flex;
      flex-direction: column;
      background: #f5f5f5;
      border-radius: 8px;
      overflow: hidden;
      min-height: 0;
    }

    .kds-column-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 12px;
      font-weight: 600;
      font-size: 13px;
      color: white;
      flex-shrink: 0;
      &.pendente    { background: #ff9800; }
      &.em-preparo  { background: #2196f3; }
      &.pronto      { background: #4caf50; }
    }

    .badge {
      margin-left: auto;
      background: rgba(255,255,255,0.3);
      border-radius: 12px;
      padding: 1px 7px;
      font-size: 12px;
    }

    .kds-drop-zone {
      flex: 1;
      padding: 6px;
      overflow-y: auto;
      min-height: 60px;
    }

    .kds-card {
      margin-bottom: 6px;
      display: flex;
      align-items: flex-start;
      gap: 2px;
      cursor: grab;
      border-left: 4px solid #ff9800;
      &.em-preparo-card { border-left-color: #2196f3; }
      &.pronto-card     { border-left-color: #4caf50; opacity: 0.85; }
    }

    .kds-card-drag-handle {
      padding: 6px 2px;
      color: #bbb;
      cursor: grab;
      &:active { cursor: grabbing; }
    }

    .kds-card-body { padding: 6px 6px 6px 0; flex: 1; min-width: 0; }
    .kds-card-title { font-weight: 600; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kds-card-sub   { color: #666; font-size: 11px; margin-top: 1px; }
    .kds-card-qty   { font-size: 18px; font-weight: 700; color: #333; margin: 2px 0; }
    .kds-card-obs   { color: #888; font-size: 11px; font-style: italic; }
    .kds-card-time  { color: #aaa; font-size: 10px; margin-top: 2px; }

    .kds-drag-placeholder {
      background: #e0e0e0;
      border: 2px dashed #bbb;
      border-radius: 4px;
      min-height: 60px;
      margin-bottom: 6px;
    }

    .kds-empty {
      text-align: center;
      color: #bbb;
      padding: 24px 0;
      font-size: 12px;
    }

    .cdk-drag-animating { transition: transform 250ms ease; }
    .cdk-drop-list-dragging .kds-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms ease;
    }

    /* Mobile: scroll horizontal entre colunas */
    @media (max-width: 768px) {
      .kds-page { padding: 8px; height: calc(100vh - 56px); }
      h1 { font-size: 16px; margin-bottom: 8px; }
      .kds-board {
        grid-template-columns: repeat(3, minmax(130px, 1fr));
        overflow-x: auto;
        gap: 8px;
        padding-bottom: 4px;
        /* permite scroll horizontal no touch */
        -webkit-overflow-scrolling: touch;
      }
      .kds-column { min-width: 130px; }
      .kds-card-title { font-size: 12px; }
      .kds-card-qty   { font-size: 16px; }
      .kds-column-header { padding: 8px 10px; font-size: 12px; }
    }
  `]
})
export class CozinhaComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private ws = inject(WebSocketService);
  private snackBar = inject(MatSnackBar);
  i18n = inject(I18nService);
  private wsSub?: Subscription;

  loading = signal(true);
  pendentes = signal<ItemCozinhaResponse[]>([]);
  emPreparo = signal<ItemCozinhaResponse[]>([]);
  prontos   = signal<ItemCozinhaResponse[]>([]);

  // mapa de coluna -> status no backend
  private readonly statusMap: Record<string, string> = {
    pendentes: 'PENDENTE',
    emPreparo: 'EM_PREPARO',
    prontos:   'PRONTO'
  };

  ngOnInit(): void {
    this.carregarItens();
    this.wsSub = this.ws.subscribe<any>('/topic/cozinha')
      .subscribe(data => {
        if (typeof data === 'string') return;
        if (Array.isArray(data)) {
          this.processarItens(data);
        } else {
          const item = data as ItemCozinhaResponse;
          // toca som ao receber novo pedido PENDENTE
          if (item.status === 'PENDENTE') this.tocarSom();
          this.mergeItem(item);
        }
      });
  }

  ngOnDestroy(): void { this.wsSub?.unsubscribe(); }

  carregarItens(): void {
    this.loading.set(true);
    this.http.get<ItemCozinhaResponse[]>(`${environment.apiUrl}/cozinha/pedidos`).subscribe({
      next: data => { this.processarItens(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snackBar.open('Erro ao carregar pedidos', 'Fechar', { duration: 3000 }); }
    });
  }

  processarItens(data: ItemCozinhaResponse[]): void {
    this.pendentes.set(data.filter(i => i.status === 'PENDENTE'));
    this.emPreparo.set(data.filter(i => i.status === 'EM_PREPARO'));
    this.prontos.set(data.filter(i => i.status === 'PRONTO'));
  }

  // atualiza apenas o item que mudou, sem substituir a lista inteira
  mergeItem(updated: ItemCozinhaResponse): void {
    const lists: Array<[() => ItemCozinhaResponse[], (v: ItemCozinhaResponse[]) => void]> = [
      [this.pendentes, v => this.pendentes.set(v)],
      [this.emPreparo, v => this.emPreparo.set(v)],
      [this.prontos,   v => this.prontos.set(v)]
    ];

    // remove o item de qualquer coluna onde ele esteja
    for (const [get, set] of lists) {
      const filtered = get().filter(i => i.id !== updated.id);
      if (filtered.length !== get().length) set(filtered);
    }

    // insere na coluna correta conforme o novo status
    const statusToSignal: Record<string, (v: ItemCozinhaResponse[]) => void> = {
      PENDENTE:   v => this.pendentes.set(v),
      EM_PREPARO: v => this.emPreparo.set(v),
      PRONTO:     v => this.prontos.set(v)
    };
    const setter = statusToSignal[updated.status as string];
    if (setter) {
      const col = updated.status === 'PENDENTE' ? this.pendentes()
                : updated.status === 'EM_PREPARO' ? this.emPreparo()
                : this.prontos();
      setter([...col, updated]);
    }
    // ENTREGUE/CANCELADO: item some das colunas (já removido acima)
  }

  onDrop(event: CdkDragDrop<ItemCozinhaResponse[]>): void {
    if (event.previousContainer === event.container) {
      // reordenação dentro da mesma coluna — só visual
      const list = [...event.container.data];
      moveItemInArray(list, event.previousIndex, event.currentIndex);
      this.updateSignal(event.container.id, list);
      return;
    }

    const item = event.previousContainer.data[event.previousIndex];
    const novoStatus = this.statusMap[event.container.id];

    if (!novoStatus) return;

    // atualiza visualmente de imediato
    const origem = [...event.previousContainer.data];
    const destino = [...event.container.data];
    transferArrayItem(origem, destino, event.previousIndex, event.currentIndex);
    this.updateSignal(event.previousContainer.id, origem);
    this.updateSignal(event.container.id, destino);

    // persiste no backend
    this.http.patch(`${environment.apiUrl}/cozinha/itens/${item.id}/status`, { status: novoStatus }).subscribe({
      error: () => {
        // reverte em caso de erro
        this.snackBar.open('Erro ao atualizar status', 'Fechar', { duration: 3000 });
        this.carregarItens();
      }
    });
  }

  private updateSignal(id: string, list: ItemCozinhaResponse[]): void {
    if (id === 'pendentes') this.pendentes.set(list);
    else if (id === 'emPreparo') this.emPreparo.set(list);
    else if (id === 'prontos') this.prontos.set(list);
  }

  private tocarSom(): void {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch { /* ignora se AudioContext não disponível */ }
  }
}
