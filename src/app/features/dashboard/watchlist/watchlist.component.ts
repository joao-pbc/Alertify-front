import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { StockCardComponent } from '../stock-card/stock-card.component';
import { StockSearchComponent } from '../stock-search/stock-search.component';
import { HttpErrorResponse } from '@angular/common/http';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StockService } from '../../../core/services/stock.service';
import { StockDTO } from '../../../core/models/stock.model';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule, StockCardComponent, StockSearchComponent, LoadingSpinnerComponent],
  templateUrl: './watchlist.component.html'
})
export class WatchlistComponent implements OnInit {
  stocks: StockDTO[] = [];
  loading = true;
  error = '';

  constructor(
    private stockService : StockService,
    private snackBar : MatSnackBar
  ) {

  }

  ngOnInit(): void {
    this.loadWatchlist();
  }

  loadWatchlist(): void {
    this.loading = true;
    this.stockService.getWatchlist().subscribe({
      next: stocks => {
        this.stocks = stocks;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.error = err.error?.message ?? 'Erro ao carregar watchlist';
        this.loading = false;
      }
    });
  }

  onStockRemoved(id: number): void {
    this.stocks = this.stocks.filter(s => s.id !== id);
    this.snackBar.open('Ativo removido', 'Fechar', { duration: 2000 });
  }

  onStockToggled(updated: StockDTO): void {
    const idx = this.stocks.findIndex(s => s.id === updated.id);
    if (idx !== -1) {
      this.stocks = [
        ...this.stocks.slice(0, idx),
        updated,
        ...this.stocks.slice(idx + 1)
      ];
    }
  }

  onStockAdded(): void {
    this.loadWatchlist();
  }

  get activeCount(): number {
    return this.stocks.filter(s => s.active).length;
  }
}
