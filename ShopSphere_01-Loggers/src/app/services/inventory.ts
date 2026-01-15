
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Product } from '../models/product';
import { ProductService } from './product';

/**
 * Monitoring and management of product stock levels and reorder thresholds.
 */
@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private lowStockCountSubject = new BehaviorSubject<number>(0);
  public lowStockCount$ = this.lowStockCountSubject.asObservable();

  private readonly inventoryApiUrl = 'http://localhost:8080/api/v1/inventory';

  constructor(
    private http: HttpClient,
    private productService: ProductService
  ) {
    // Initial load
    this.refreshLowStockCount();
  }

  /**
   * Retrieves all products from the underlying product service.
   * Products now include stockLevel and reorderThreshold from the backend.
   */
  getProducts(): Observable<Product[]> {
    return this.productService.getProducts();
  }

  /**
   * Re-evaluates which products are below their reorder threshold.
   * Updates the lowStockCount$ observable.
   */
  refreshLowStockCount(): void {
    this.getProducts().subscribe({
      next: products => {
        const count = products.filter(
          p =>
            typeof p.stockLevel === 'number' &&
            typeof p.reorderThreshold === 'number' &&
            p.stockLevel <= p.reorderThreshold
        ).length;
        this.lowStockCountSubject.next(count);
      },
      error: err => console.error('Failed to refresh low stock count', err)
    });
  }

  updateStock(productId: string, stockLevel: number): Observable<any> {
    const payload = { quantity: stockLevel };
    return this.http.put(`${this.inventoryApiUrl}/${productId}`, payload).pipe(
      tap(() => this.refreshLowStockCount())
    );
  }

  updateReorderThreshold(productId: string, reorderThreshold: number): Observable<any> {
    const payload = { threshold: reorderThreshold };
    return this.http.put(`${this.inventoryApiUrl}/${productId}`, payload).pipe(
      tap(() => this.refreshLowStockCount())
    );
  }

  updateInventory(productId: string, stockLevel: number, reorderThreshold: number): Observable<any> {
    const payload = { quantity: stockLevel, threshold: reorderThreshold };
    return this.http.put(`${this.inventoryApiUrl}/${productId}`, payload).pipe(
      tap(() => this.refreshLowStockCount())
    );
  }
}
