import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartItem } from '../../../models/cart-item';
import { Cart as CartModel } from '../../../models/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  @Input() cart: CartModel | null = null;

  @Output() updateQuantity = new EventEmitter<{
    itemId: number;
    quantity: number;
  }>();
  @Output() removeItem = new EventEmitter<number>();
  @Output() continueShopping = new EventEmitter<void>();
  @Output() checkout = new EventEmitter<void>();

  get items(): CartItem[] {
    return this.cart?.items || [];
  }

  get hasItems(): boolean {
    return this.items.length > 0;
  }
  onContinueShopping(): void {
    this.continueShopping.emit();
  }

  onRemoveItem(id: number): void {
    this.removeItem.emit(id);
  }

  get subtotal(): number {
    return this.cart?.subtotal || 0;
  }

  get tax(): number {
    return this.cart?.tax || 0;
  }

  get shipping(): number {
    return this.cart?.shipping || 0;
  }

  get total(): number {
    return this.cart?.totalAmount || 0;
  }

  decrease(item: CartItem): void {
    if (item.quantity > 1) {
      this.updateQuantity.emit({
        itemId: item.id,
        quantity: item.quantity - 1
      });
    }
  }

  increase(item: CartItem): void {
    this.updateQuantity.emit({
      itemId: item.id,
      quantity: item.quantity + 1
    });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://via.placeholder.com/150?text=No+Image';
  }

  /** Called from the "Proceed to Checkout" button */
  handleCheckout(): void {
    if (!this.hasItems) {
      alert('Your cart is empty. Add some products before checking out.');
      return;
    }
    this.checkout.emit();
  }
}
