export interface StockDTO {
  id: number;
  ticker: string;
  name: string;
  exchange: string;
  active: boolean;
  createdAt: string;
}

export interface StockRequest {
  ticker: string;
  name: string;
  exchange: string;
}

export interface TickerSearchResult {
  ticker: string;
  name: string;
  exchange: string;
}
