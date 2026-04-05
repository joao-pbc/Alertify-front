import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StockDTO, StockRequest, TickerSearchResult } from '../models/stock.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/stocks`;

  getWatchlist(): Observable<StockDTO[]> {
    return this.http.get<ApiResponse<StockDTO[]>>(this.baseUrl).pipe(
      map(res => res.data)
    );
  }

  addStock(payload: StockRequest): Observable<StockDTO> {
    return this.http.post<ApiResponse<StockDTO>>(this.baseUrl, payload).pipe(
      map(res => res.data)
    );
  }

  removeStock(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`).pipe(
      map(() => undefined)
    );
  }

  toggleStock(id: number): Observable<StockDTO> {
    return this.http.patch<ApiResponse<StockDTO>>(`${this.baseUrl}/${id}/toggle`, {}).pipe(
      map(res => res.data)
    );
  }

  searchTicker(symbol: string): Observable<TickerSearchResult[]> {
    const params = new HttpParams().set('symbol', symbol);
    return this.http.get<ApiResponse<TickerSearchResult[]>>(`${this.baseUrl}/ticker`, { params }).pipe(
      map(res => res.data)
    );
  }

  getAllTickers(): Observable<TickerSearchResult[]> {
    return this.http.get<ApiResponse<TickerSearchResult[]>>(`${this.baseUrl}/all`).pipe(
      map(res => res.data)
    );
  }
}
