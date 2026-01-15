// src/app/components/admin/admin-dashboard/admin-dashboard.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService, DashboardStats } from '../../../services/dashboard';
import { OrderService } from '../../../services/order';
import { Order } from '../../../models/order';

interface RepeatedProductReportItem {
  name: string;
  image: string;
  timesOrdered: number;
  totalQuantity: number;
  totalRevenue: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboard implements OnInit {
  // Stats
  activeProductsCount = 0;
  totalOrders = 0;
  totalRevenue = 0;
  avgOrderValue = 0;
  lowStockCount = 0; // New stat from backend

  // Orders for reports (kept for client-side report generation for now)
  orders: Order[] = [];

  // Reports
  showReports = true;
  reportStartDate = '';
  reportEndDate = '';
  filteredOrders: Order[] = [];
  repeatedProductsReport: RepeatedProductReportItem[] = [];

  constructor(
    private dashboardService: DashboardService,
    private orderService: OrderService
  ) { }

  ngOnInit(): void {
    this.loadStats();
    this.loadOrders();
  }

  loadStats(): void {
    this.dashboardService.getStats().subscribe({
      next: (stats: DashboardStats) => {
        this.totalOrders = stats.totalOrders;
        this.totalRevenue = stats.totalRevenue;
        this.activeProductsCount = stats.activeProducts;
        this.lowStockCount = stats.lowStockCount;
        this.avgOrderValue = this.totalOrders > 0 ? this.totalRevenue / this.totalOrders : 0;
      },
      error: err => console.error('Failed to load dashboard stats', err)
    });
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe({
      next: orders => {
        this.orders = orders;
        this.filteredOrders = orders;
        // Manual stats calculation removed, replaced by loadStats()
        // We still calculate reports here
        this.calculateRepeatedProducts();
      },
      error: err => {
        console.error('Failed to load orders', err);
      }
    });
  }

  // Reports logic remains client-side for now
  filterReports(): void {
    if (!this.reportStartDate || !this.reportEndDate) {
      alert('Please select both start and end dates');
      return;
    }

    const start = new Date(this.reportStartDate);
    const end = new Date(this.reportEndDate);
    end.setHours(23, 59, 59, 999);

    this.filteredOrders = this.orders.filter(order => {
      const orderDate = this.parseDate(order.placedOn);
      return orderDate >= start && orderDate <= end;
    });
  }

  private parseDate(dateStr: string): Date {
    // Handle format like "3/12/2025"
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    return new Date(dateStr);
  }

  getReportRevenue(): number {
    return this.filteredOrders.reduce((sum, o) => sum + o.amount, 0);
  }

  getReportOrderCount(): number {
    return this.filteredOrders.length;
  }

  private calculateRepeatedProducts(): void {
    const productMap = new Map<string, RepeatedProductReportItem>();

    this.orders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          const key = item.name;

          if (!productMap.has(key)) {
            productMap.set(key, {
              name: item.name,
              image: item.image,
              timesOrdered: 0,
              totalQuantity: 0,
              totalRevenue: 0
            });
          }

          const reportItem = productMap.get(key)!;
          reportItem.timesOrdered++;
          reportItem.totalQuantity += item.quantity;
          reportItem.totalRevenue += (item.price * item.quantity);
        });
      }
    });

    this.repeatedProductsReport = Array.from(productMap.values())
      .sort((a, b) => b.timesOrdered - a.timesOrdered)
      .filter(item => item.timesOrdered > 2);
  }
}
