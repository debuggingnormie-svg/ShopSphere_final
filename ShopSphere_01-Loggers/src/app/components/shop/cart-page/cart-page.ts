import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Cart as CartComponent } from '../cart/cart';
import { CartService } from '../../../services/cart';
import { Cart } from '../../../models/cart';

@Component({
    selector: 'app-cart-page',
    standalone: true,
    imports: [CommonModule, CartComponent],
    templateUrl: './cart-page.html',
    styleUrls: ['./cart-page.css']
})
export class CartPage implements OnInit {
    cart: Cart | null = null;

    constructor(
        public cartService: CartService,
        private router: Router,
        private titleService: Title
    ) { }

    ngOnInit(): void {
        this.titleService.setTitle('Shopping Cart - ShopSphere');
        this.loadCart();
    }

    loadCart(): void {
        this.cartService.getCart().subscribe({
            next: (cart) => {
                this.cart = cart;
            },
            error: (err) => console.error('Failed to load cart', err)
        });
    }

    onUpdateQuantity(event: { itemId: number; quantity: number }): void {
        this.cartService.updateCartItem(event.itemId, event.quantity).subscribe({
            next: (cart) => this.cart = cart,
            error: (err) => alert('Failed to update quantity.')
        });
    }

    onRemoveItem(itemId: number): void {
        if (confirm('Are you sure you want to remove this item?')) {
            this.cartService.removeItem(itemId).subscribe({
                next: (cart) => this.cart = cart,
                error: (err) => alert('Failed to remove item.')
            });
        }
    }

    onContinueShopping(): void {
        this.router.navigate(['/products']);
    }

    onCheckout(): void {
        if (!this.cart || !this.cart.items || this.cart.items.length === 0) {
            alert('Your cart is empty.');
            return;
        }
        this.router.navigate(['/payment']);
    }
}
