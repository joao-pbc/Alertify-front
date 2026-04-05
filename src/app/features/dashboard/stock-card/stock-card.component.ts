import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { StockDTO } from '../../../core/models/stock.model';
import { StockService } from '../../../core/services/stock.service';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-stock-card',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatSnackBarModule, RelativeTimePipe],
  templateUrl: './stock-card.component.html'
})
export class StockCardComponent {
  @Input({ required: true }) stock!: StockDTO;
  @Output() removed = new EventEmitter<number>();
  @Output() toggled = new EventEmitter<StockDTO>();

  readonly stockService = inject(StockService);
  readonly snackBar = inject(MatSnackBar);

  togglingId: number | null = null;
  deletingId: number | null = null;
  showConfirm = false;

  onToggle(): void {
    this.togglingId = this.stock.id;
    this.stockService.toggleStock(this.stock.id).subscribe({
      next: updated => {
        this.togglingId = null;
        this.toggled.emit(updated);
      },
      error: (err: HttpErrorResponse) => {
        this.togglingId = null;
        this.snackBar.open(err.error?.message ?? 'Erro ao atualizar ativo', 'Fechar', { duration: 3000 });
      }
    });
  }

  confirmDelete(): void {
    this.showConfirm = true;
  }

  cancelDelete(): void {
    this.showConfirm = false;
  }

  onDelete(): void {
    this.deletingId = this.stock.id;
    this.showConfirm = false;
    this.stockService.removeStock(this.stock.id).subscribe({
      next: () => {
        this.deletingId = null;
        this.removed.emit(this.stock.id);
      },
      error: (err: HttpErrorResponse) => {
        this.deletingId = null;
        this.snackBar.open(err.error?.message ?? 'Erro ao remover ativo', 'Fechar', { duration: 3000 });
      }
    });
  }
}
