/**
 * Standalone Shopping Cart
 * A vanilla JavaScript shopping cart that works on any HTML website
 * with persistent storage across pages using localStorage
 */

class ShoppingCart {
    constructor() {
        this.items = [];
        this.isOpen = false;
        this.storageKey = 'shopping-cart-items';

        // Initialize cart
        this.loadCartFromStorage();
        this.initializeElements();
        this.bindEvents();
        this.updateCartDisplay();
    }

    // Load cart items from localStorage
    loadCartFromStorage() {
        try {
            const savedItems = localStorage.getItem(this.storageKey);
            if (savedItems) {
                this.items = JSON.parse(savedItems);
            }
        } catch (error) {
            console.error('Error loading cart from storage:', error);
            this.items = [];
        }
    }

    // Save cart items to localStorage
    saveCartToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.items));
        } catch (error) {
            console.error('Error saving cart to storage:', error);
        }
    }

    // Initialize DOM elements
    initializeElements() {
        this.cartBtn = document.getElementById('cartBtn');
        this.cartBadge = document.getElementById('cartBadge');
        this.cartSidebar = document.getElementById('cartSidebar');
        this.cartOverlay = document.getElementById('cartOverlay');
        this.closeCart = document.getElementById('closeCart');
        this.cartItems = document.getElementById('cartItems');
        this.cartTotal = document.getElementById('cartTotal');
        this.clearCartBtn = document.getElementById('clearCart');
        this.addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
    }

    // Bind event listeners
    bindEvents() {
        // Cart toggle events
        if (this.cartBtn) {
            this.cartBtn.addEventListener('click', () => this.toggleCart());
        }

        if (this.closeCart) {
            this.closeCart.addEventListener('click', () => this.closeCartSidebar());
        }

        if (this.cartOverlay) {
            this.cartOverlay.addEventListener('click', () => this.closeCartSidebar());
        }

        // Clear cart event
        if (this.clearCartBtn) {
            this.clearCartBtn.addEventListener('click', () => this.clearCart());
        }

        // Add to cart events
        this.addToCartBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleAddToCart(e));
        });

        // Escape key to close cart
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeCartSidebar();
            }
        });
    }

    // Handle add to cart button clicks
    handleAddToCart(event) {
        const btn = event.target;
        const product = {
            id: btn.dataset.id,
            name: btn.dataset.name,
            price: parseFloat(btn.dataset.price),
            image: btn.dataset.image
        };

        this.addItem(product);

        // Visual feedback
        btn.style.background = '#28a745';
        btn.textContent = 'Added!';
        setTimeout(() => {
            btn.style.background = '#333';
            btn.textContent = 'Add to Cart';
        }, 1000);
    }

    // Add item to cart
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                ...product,
                quantity: quantity,
                cartId: this.generateCartId()
            });
        }

        this.saveCartToStorage();
        this.updateCartDisplay();
    }

    // Remove item from cart
    removeItem(cartId) {
        this.items = this.items.filter(item => item.cartId !== cartId);
        this.saveCartToStorage();
        this.updateCartDisplay();
    }

    // Update item quantity
    updateQuantity(cartId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItem(cartId);
            return;
        }

        const item = this.items.find(item => item.cartId === cartId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCartToStorage();
            this.updateCartDisplay();
        }
    }

    // Clear entire cart
    clearCart() {
        if (this.items.length === 0) return;

        if (confirm('Are you sure you want to clear your cart?')) {
            this.items = [];
            this.saveCartToStorage();
            this.updateCartDisplay();
        }
    }

    // Toggle cart sidebar
    toggleCart() {
        if (this.isOpen) {
            this.closeCartSidebar();
        } else {
            this.openCartSidebar();
        }
    }

    // Open cart sidebar
    openCartSidebar() {
        this.isOpen = true;
        if (this.cartSidebar) this.cartSidebar.classList.add('open');
        if (this.cartOverlay) this.cartOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
    }

    // Close cart sidebar
    closeCartSidebar() {
        this.isOpen = false;
        if (this.cartSidebar) this.cartSidebar.classList.remove('open');
        if (this.cartOverlay) this.cartOverlay.classList.remove('visible');
        document.body.style.overflow = '';
    }

    // Update cart display (badge, items, total)
    updateCartDisplay() {
        this.updateCartBadge();
        this.updateCartItems();
        this.updateCartTotal();
    }

    // Update cart badge
    updateCartBadge() {
        const totalItems = this.getTotalItems();

        if (this.cartBadge) {
            this.cartBadge.textContent = totalItems > 99 ? '99+' : totalItems;

            if (totalItems > 0) {
                this.cartBadge.classList.add('visible');
            } else {
                this.cartBadge.classList.remove('visible');
            }
        }
    }

    // Update cart items display
    updateCartItems() {
        if (!this.cartItems) return;

        if (this.items.length === 0) {
            this.cartItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                    <p>Your cart is empty</p>
                    <p style="font-size: 14px; color: #999; margin-top: 8px;">Add some items to get started</p>
                </div>
            `;
            return;
        }

        this.cartItems.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" />
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" onclick="cart.updateQuantity('${item.cartId}', ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="cart.updateQuantity('${item.cartId}', ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button class="remove-btn" onclick="cart.removeItem('${item.cartId}')" title="Remove item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `).join('');
    }

    // Update cart total
    updateCartTotal() {
        const total = this.getCartTotal();
        if (this.cartTotal) {
            this.cartTotal.textContent = total.toFixed(2);
        }
    }

    // Get total number of items
    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Get cart total price
    getCartTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Generate unique cart ID
    generateCartId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Public methods for external use

    // Add item programmatically
    addItemByData(id, name, price, image, quantity = 1) {
        const product = { id, name, price: parseFloat(price), image };
        this.addItem(product, quantity);
    }

    // Get cart items (for external use)
    getCartItems() {
        return [...this.items];
    }

    // Get cart summary (for external use)
    getCartSummary() {
        return {
            items: this.getCartItems(),
            totalItems: this.getTotalItems(),
            totalPrice: this.getCartTotal()
        };
    }
}

// Initialize cart when DOM is loaded
let cart;

document.addEventListener('DOMContentLoaded', function() {
    cart = new ShoppingCart();

    // Make cart available globally for easy integration
    window.shoppingCart = cart;

    console.log('Shopping Cart initialized');
});

// Export for module use (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShoppingCart;
}
