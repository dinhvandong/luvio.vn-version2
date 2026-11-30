/**
 * Micro Frontend Cross-App Communication Bus
 * Enables decoupled, autonomous communication between Micro Frontends
 * without direct module coupling.
 */

type EventHandler<T = any> = (payload: T) => void;

class MFEEventBus {
  private events: Map<string, Set<EventHandler>> = new Map();

  subscribe<T = any>(event: string, handler: EventHandler<T>): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    const handlers = this.events.get(event)!;
    handlers.add(handler);

    // Return unsubscribe function
    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.events.delete(event);
      }
    };
  }

  emit<T = any>(event: string, payload?: T): void {
    const handlers = this.events.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(payload);
        } catch (err) {
          console.error(`[MFE EventBus] Error in handler for event "${event}":`, err);
        }
      });
    }
  }
}

export const eventBus = new MFEEventBus();

export const MFE_EVENTS = {
  NAVIGATE_TAB: 'mfe:navigate_tab',
  OPEN_CATEGORY_DETAIL: 'mfe:open_category_detail',
  OPEN_BRAND_DETAIL: 'mfe:open_brand_detail',
  OPEN_TRACKING: 'mfe:open_tracking',
  OPEN_WALLET: 'mfe:open_wallet',
  OPEN_REFERRAL: 'mfe:open_referral',
  OPEN_PARTNER: 'mfe:open_partner',
  OPEN_WEBHOOK_SIMULATOR: 'mfe:open_webhook_simulator',
  OPEN_ADMIN: 'mfe:open_admin',
  OPEN_AUTH: 'mfe:open_auth',
  PURCHASE_SIMULATED: 'mfe:purchase_simulated',
  DATA_REFRESH_REQUESTED: 'mfe:data_refresh_requested',
  ROLE_SWITCHED: 'mfe:role_switched',
  OPEN_CART: 'mfe:open_cart',
  OPEN_MERCHANT_INFO: 'mfe:open_merchant_info',
  ADD_TO_CART: 'mfe:add_to_cart',
  CART_UPDATED: 'mfe:cart_updated',
  OPEN_DIRECTIONS: 'mfe:open_directions',
  OPEN_QR_PAYMENT: 'mfe:open_qr_payment',
  OPEN_REVIEW_MODAL: 'mfe:open_review_modal',
  OPEN_PRODUCT_DETAIL: 'mfe:open_product_detail',
} as const;
