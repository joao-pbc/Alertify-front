import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { StockRequest, TickerSearchResult } from '../../../core/models/stock.model';
import { StockService } from '../../../core/services/stock.service';

@Component({
  selector: 'app-stock-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  templateUrl: './stock-search.component.html'
})
export class StockSearchComponent {
  @Output() stockAdded = new EventEmitter<void>();

  readonly stockService = inject(StockService);
  readonly snackBar = inject(MatSnackBar);

  searchControl = new FormControl('', [Validators.minLength(1)]);
  results: TickerSearchResult[] = [];
  searching = false;
  addingTicker: string | null = null;
  noResults = false;

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(value => {
        const term = (value ?? '').trim();
        if (!term) {
          this.results = [];
          this.noResults = false;
          return of([]);
        }
        this.searching = true;
        this.noResults = false;
        return this.stockService.searchTicker(term).pipe(
          catchError(() => {
            this.searching = false;
            return of([]);
          })
        );
      })
    ).subscribe(results => {
      this.searching = false;
      this.results = results;
      this.noResults = results.length === 0 && (this.searchControl.value?.trim().length ?? 0) > 0;
    });
  }

  addStock(ticker: TickerSearchResult): void {
    this.addingTicker = ticker.ticker;
    const payload: StockRequest = {
      ticker: ticker.ticker,
      name: ticker.name,
      exchange: ticker.exchange
    };

    this.stockService.addStock(payload).subscribe({
      next: () => {
        this.addingTicker = null;
        this.results = [];
        this.searchControl.setValue('');
        this.snackBar.open(`${ticker.ticker} adicionado à watchlist!`, 'Fechar', { duration: 3000 });
        this.stockAdded.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.addingTicker = null;
        this.snackBar.open(err.error?.message ?? 'Erro ao adicionar ativo', 'Fechar', { duration: 3000 });
      }
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.results = [];
    this.noResults = false;
  }
}
