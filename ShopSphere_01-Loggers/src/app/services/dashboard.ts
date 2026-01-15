import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardStats {
    totalOrders: number;
    totalRevenue: number;
    totalProducts: number;
    activeProducts: number;
    lowStockCount: number;
}

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private readonly apiUrl = 'http://localhost:8080/api/v1/dashboard';

    constructor(private http: HttpClient) { }

    getStats(): Observable<DashboardStats> {
        return this.http.get<DashboardStats>(`${this.apiUrl}/stats`);
    }
}
