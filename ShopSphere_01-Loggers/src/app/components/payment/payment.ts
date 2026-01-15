
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';
import { ProductService } from '../../services/product';
import { InventoryService } from '../../services/inventory';
import { Order, OrderStatus, Address } from '../../models/order';
import { CartItem } from '../../models/cart-item';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css']
})
export class Payment implements OnInit {
  cartItems: CartItem[] = [];
  isLoading = false;
  errorMessage = '';

  // Address form
  address: Address = {
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  };

  // Payment form
  paymentMethod = 'card';
  cardNumber = '';
  cardName = '';
  cardExpiry = '';
  cardCvv = '';

  get subtotal(): number {
    return this.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  get tax(): number {
    return this.subtotal * 0.1;
  }

  get shipping(): number {
    return this.cartItems.length > 0 ? 15.0 : 0;
  }

  get total(): number {
    return this.subtotal + this.tax + this.shipping;
  }

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private productService: ProductService,
    private inventoryService: InventoryService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user || user.role !== 'CUSTOMER') {
      this.router.navigate(['/products']);
      return;
    }

    // Load cart from server
    this.cartService.getCart().subscribe({
      next: (cart) => {
        this.cartItems = cart ? cart.items : [];
        if (this.cartItems.length === 0) {
          this.router.navigate(['/products']);
        }
      },
      error: () => this.router.navigate(['/products'])
    });

    // Pre-fill address if user has one
    if (user.address) {
      this.address = { ...user.address };
    }
  }

  onSubmit(): void {
    // Validate address
    if (!this.address.street || !this.address.city || !this.address.state ||
      !this.address.zipCode || !this.address.country) {
      this.errorMessage = 'Please fill in all address fields.';
      return;
    }

    // Validate payment (basic validation)
    if (this.paymentMethod === 'card') {
      if (!this.cardNumber || !this.cardName || !this.cardExpiry || !this.cardCvv) {
        this.errorMessage = 'Please fill in all payment details.';
        return;
      }
    }

    const user = this.authService.getCurrentUser();
    if (!user || !user.id) {
      this.errorMessage = 'Please log in to complete your order.';
      return;
    }

    /* Stock validation removed as we don't have stock data in CartItem. 
       Backend should validate order placement. */
    const stockErrors: string[] = [];

    // ...

    if (stockErrors.length > 0) {
      this.errorMessage = 'Cannot proceed with checkout:\n\n' + stockErrors.join('\n');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const today = new Date();
    const placedOn = today.toISOString();
    const estimated = new Date();
    estimated.setDate(today.getDate() + 7);
    const estimatedDelivery = estimated.toLocaleDateString('en-IN');

    const orderItems = this.cartItems.map(i => ({
      productId: i.productId,
      name: i.name,
      image: i.image,
      quantity: i.quantity,
      price: i.price
    }));

    const payload: Omit<Order, 'id'> = {
      userId: user.id,
      placedOn,
      amount: this.total,
      status: 'Confirmed' as OrderStatus,
      items: orderItems,
      estimatedDelivery,
      logistics: {
        carrier: 'Not assigned',
        trackingId: '-',
        currentLocation: 'Order confirmed'
      },
      deliveryAddress: { ...this.address }
    };

    this.orderService.createOrder(payload).subscribe({
      next: () => {
        // Backend should handle inventory updates
        this.cartService.clearCart().subscribe();
        this.router.navigate(['/orders']);
      },
      error: err => {
        console.error('Failed to place order', err);
        this.errorMessage = 'Failed to place order. Please try again.';
        this.isLoading = false;
      }
    });
  }

  /* Inventory update moved to backend */

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://via.placeholder.com/150?text=No+Image';
  }

  onCancel(): void {
    this.router.navigate(['/products']);
  }
}
