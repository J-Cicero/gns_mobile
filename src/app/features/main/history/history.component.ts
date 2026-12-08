import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent, IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent, ViewWillEnter
} from '@ionic/angular/standalone';
import { RouterModule } from '@angular/router';
import { WalletService } from '../../../core/services/wallet.service';
import { TransactionResponse } from '../../../core/models/transaction.model';
import { Page } from '../../../core/models/page.model';
import { StudentProfile } from '../../../core/models/student.model';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss'],
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    IonContent, IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent
  ]
})
export class HistoryComponent implements OnInit, ViewWillEnter {

  transactions: TransactionResponse[] = [];
  studentTrackingId = '';
  isLoading = true;
  errorMessage = '';
  page = 0;
  private readonly PAGE_SIZE = 15;
  hasMore = true;

  constructor(private walletService: WalletService) { }

  ngOnInit() {
    this.loadHistory();
  }

  ionViewWillEnter() {
    this.page = 0;
    this.hasMore = true;
    this.loadHistory();
  }

  loadHistory(event?: any) {
    const profileStr = localStorage.getItem('student_profile');
    if (!profileStr) {
      this.isLoading = false;
      if (event) event.target.complete();
      return;
    }
    const profile: StudentProfile = JSON.parse(profileStr);
    this.studentTrackingId = profile.trackingId;

    if (this.page === 0) {
      this.isLoading = true;
      this.errorMessage = '';
    }

    this.walletService.getRecentTransactions(profile.trackingId, this.page, this.PAGE_SIZE).subscribe({
      next: (res: Page<TransactionResponse>) => {
        const items = res?.content || [];
        if (this.page === 0) {
          this.transactions = items;
        } else {
          this.transactions = [...this.transactions, ...items];
        }

        this.hasMore = res?.last === false;
        this.isLoading = false;
        if (event) event.target.complete();
      },
      error: () => {
        this.isLoading = false;
        this.hasMore = false;
        this.errorMessage = 'Impossible de charger l’historique. Veuillez réessayer.';
        if (event) event.target.complete();
      }
    });
  }

  isDebit(tx: TransactionResponse): boolean {
    if (this.studentTrackingId && tx.senderTrackingId) {
      return tx.senderTrackingId === this.studentTrackingId;
    }
    return true;
  }

  getCounterpartyName(tx: TransactionResponse): string {
    return this.isDebit(tx)
      ? (tx.receiverName || 'Boutique')
      : (tx.senderName || 'StudCash');
  }

  getDisplayAmount(tx: TransactionResponse): number {
    return this.isDebit(tx)
      ? (tx.amountDebited ?? tx.amount ?? 0)
      : (tx.amountCredited ?? tx.amount ?? 0);
  }

  formatAmount(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value || 0);
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'VALIDE': return 'Validé';
      case 'EN_ATTENTE': return 'En attente';
      case 'ANNULE': return 'Annulé';
      case 'ECHOUE': return 'Échoué';
      default: return status;
    }
  }

  getShortRef(trackingId?: string): string {
    return trackingId ? `#${trackingId.substring(0, 8).toUpperCase()}` : '';
  }

  loadMore(event: any) {
    if (!this.hasMore) {
      event.target.complete();
      return;
    }
    this.page++;
    this.loadHistory(event);
  }

  doRefresh(event: any) {
    this.page = 0;
    this.hasMore = true;
    this.loadHistory(event);
  }
}
