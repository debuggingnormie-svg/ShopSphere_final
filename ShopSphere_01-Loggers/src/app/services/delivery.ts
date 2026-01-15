// src/app/services/delivery.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from '../models/order';

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
  private readonly apiUrl = 'http://localhost:8080/api/v1/delivery';

  constructor(private http: HttpClient) { }

  updateLogistics(orderId: number, carrier: string, trackingId: string, currentLocation: string): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}/logistics`, {
      carrier,
      trackingId,
      currentLocation
    });
  }

  updateStatus(orderId: number, status: string): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}/status`, { status });
  }

  /**
   * Get tracking URL for a carrier and tracking ID
   * @param carrier The delivery carrier name
   * @param trackingId The tracking ID
   * @returns The tracking URL for the carrier
   */
  getTrackingUrl(carrier: string, trackingId: string): string {
    const carrierLower = carrier.toLowerCase();
    if (carrierLower.includes('shiprocket') || carrierLower.includes('delhivery')) {
      return `https://www.shiprocket.in/tracking/${trackingId}`;
    } else if (carrierLower.includes('fedex')) {
      return `https://www.fedex.com/apps/fedextrack/?tracknumbers=${trackingId}`;
    } else if (carrierLower.includes('ups')) {
      return `https://www.ups.com/track?tracknum=${trackingId}`;
    } else if (carrierLower.includes('dhl')) {
      return `https://www.dhl.com/en/express/tracking.html?AWB=${trackingId}`;
    } else {
      // Generic tracking URL
      return `https://www.17track.net/en/track?nums=${trackingId}`;
    }
  }
}

