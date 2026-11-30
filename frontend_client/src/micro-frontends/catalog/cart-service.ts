import { CartItem } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

const CART_STORAGE_KEY = 'luvio_shopping_cart';

// Sample initial items to let users immediately test the cart if empty
const INITIAL_DEMO_ITEMS: CartItem[] = [
  {
    id: 'cart_item_1',
    productId: 'prd_food_1',
    productName: 'Trà Đào Cam Sả Phúc Long (Size L) - Tươi Mát Thơm Ngon',
    productSlug: 'tra-dao-cam-sa-phuc-long',
    merchantName: 'Phúc Long Coffee & Tea',
    merchantSlug: 'phuc-long',
    merchantLogo: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=120&q=80',
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=400&q=80',
    price: 58000,
    originalPrice: 70000,
    cashbackRate: 15,
    cashbackAmount: 8700,
    quantity: 2,
    selectedOptions: { 'Độ ngọt / Đá': '50% đường, 70% đá' },
    channel: 'instore',
    inStock: true,
  },
  {
    id: 'cart_item_2',
    productId: 'prd_fsh_1',
    productName: 'Áo Polo Nam Coolmate Cafe Khử Mùi Thoáng Khí',
    productSlug: 'ao-polo-coolmate-cafe',
    merchantName: 'Coolmate',
    merchantSlug: 'coolmate',
    merchantLogo: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=120&q=80',
    image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=400&q=80',
    price: 239000,
    originalPrice: 299000,
    cashbackRate: 12,
    cashbackAmount: 28680,
    quantity: 1,
    selectedOptions: { 'Màu sắc': 'Xanh Navy', 'Kích cỡ': 'L' },
    channel: 'delivery',
    inStock: true,
  },
];

export class CartService {
  static getCart(): CartItem[] {
    try {
      const data = localStorage.getItem(CART_STORAGE_KEY);
      if (!data) {
        // Initialize with friendly demo items on first visit
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_ITEMS));
        return INITIAL_DEMO_ITEMS;
      }
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveCart(items: CartItem[]): void {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      eventBus.emit(MFE_EVENTS.CART_UPDATED, items);
    } catch (e) {
      console.error('[CartService] Error saving cart:', e);
    }
  }

  static addToCart(item: Omit<CartItem, 'id'> & { id?: string }): { success: boolean; cart: CartItem[]; addedItem: CartItem } {
    const cart = this.getCart();
    
    // Check if same product with same options already in cart
    const existingIndex = cart.findIndex(
      (i) => i.productId === item.productId && JSON.stringify(i.selectedOptions || {}) === JSON.stringify(item.selectedOptions || {})
    );

    let finalAddedItem: CartItem;

    if (existingIndex > -1) {
      cart[existingIndex].quantity += item.quantity || 1;
      finalAddedItem = cart[existingIndex];
    } else {
      finalAddedItem = {
        ...item,
        id: item.id || `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        quantity: item.quantity || 1,
        inStock: item.inStock !== undefined ? item.inStock : true,
      };
      cart.unshift(finalAddedItem);
    }

    this.saveCart(cart);
    return { success: true, cart, addedItem: finalAddedItem };
  }

  static updateQuantity(itemId: string, quantity: number): CartItem[] {
    let cart = this.getCart();
    if (quantity <= 0) {
      return this.removeFromCart(itemId);
    }
    cart = cart.map((i) => (i.id === itemId ? { ...i, quantity } : i));
    this.saveCart(cart);
    return cart;
  }

  static removeFromCart(itemId: string): CartItem[] {
    const cart = this.getCart().filter((i) => i.id !== itemId);
    this.saveCart(cart);
    return cart;
  }

  static clearCart(): void {
    this.saveCart([]);
  }

  static getCartSummary(items?: CartItem[]) {
    const currentItems = items || this.getCart();
    const itemCount = currentItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalGmv = currentItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalOriginalPrice = currentItems.reduce((sum, item) => sum + (item.originalPrice || item.price) * item.quantity, 0);
    const totalDirectSavings = Math.max(0, totalOriginalPrice - totalGmv);
    const totalCashback = currentItems.reduce((sum, item) => sum + item.cashbackAmount * item.quantity, 0);
    const effectiveTotal = Math.max(0, totalGmv - totalCashback);

    return {
      itemCount,
      totalGmv,
      totalOriginalPrice,
      totalDirectSavings,
      totalCashback,
      effectiveTotal,
    };
  }

  static async checkout(params: {
    paymentMethod: 'instant' | 'cod' | 'debit_card' | string;
    paymentLabel?: string;
    paymentDetails?: any;
    voucherCode?: string;
    voucherDiscount?: number;
    shippingFee?: number;
    note?: string;
  }): Promise<{
    success: boolean;
    orderId: string;
    totalGmv: number;
    cashbackAmount: number;
    itemsCount: number;
    message: string;
    paymentMethod: string;
    paymentLabel: string;
  }> {
    const cart = this.getCart();
    if (cart.length === 0) {
      throw new Error('Giỏ hàng của bạn đang trống.');
    }

    const summary = this.getCartSummary(cart);
    const voucherDiscount = params.voucherDiscount || 0;
    const finalGmv = Math.max(0, summary.totalGmv - voucherDiscount);
    const orderId = `ORD-LUV-${Math.floor(100000 + Math.random() * 900000)}`;

    const paymentLabel =
      params.paymentLabel ||
      (params.paymentMethod === 'instant'
        ? 'Thanh toán luôn (VietQR 24/7)'
        : params.paymentMethod === 'cod'
        ? 'Thanh toán khi được giao (COD)'
        : 'Thẻ ghi nợ (Visa/Mastercard/NAPAS Debit)');

    // Group or pick primary merchant for tracking & double-entry ledger
    const primaryMerchantSlug = cart[0].merchantSlug || 'shopee';

    // Call server to simulate purchase, register transaction & immutable ledger entry
    const res = await fetch('/api/v1/tracking/simulate-purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantId: primaryMerchantSlug,
        gmv: finalGmv,
        orderId,
        clickId: `clk_cart_${Date.now()}`,
        paymentMethod: params.paymentMethod,
        paymentLabel,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Lỗi khi xử lý đơn hàng hoàn tiền.');
    }

    const data = await res.json();

    // Clear cart after successful checkout
    this.clearCart();
    eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);

    return {
      success: true,
      orderId,
      totalGmv: finalGmv,
      cashbackAmount: summary.totalCashback,
      itemsCount: summary.itemCount,
      paymentMethod: params.paymentMethod,
      paymentLabel,
      message: `Đơn hàng #${orderId} (${paymentLabel}) gồm ${summary.itemCount} sản phẩm đã đặt thành công! Hoàn tiền dự kiến ${new Intl.NumberFormat('vi-VN').format(summary.totalCashback)}₫ đã ghi nhận vào ví.`,
    };
  }
}
