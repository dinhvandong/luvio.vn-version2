/**
 * Asynchronous In-Process Domain Event Bus
 * Decouples microservices while maintaining SOLID Open/Closed and Single Responsibility
 */

export interface IDomainEvent<T = any> {
  eventName: string;
  occurredAt: string;
  payload: T;
  correlationId?: string;
}

export type DomainEventHandler<T = any> = (event: IDomainEvent<T>) => Promise<void> | void;

export class DomainEventBus {
  private static instance: DomainEventBus;
  private handlers: Map<string, DomainEventHandler[]> = new Map();

  private constructor() {}

  static getInstance(): DomainEventBus {
    if (!DomainEventBus.instance) {
      DomainEventBus.instance = new DomainEventBus();
    }
    return DomainEventBus.instance;
  }

  subscribe<T = any>(eventName: string, handler: DomainEventHandler<T>): () => void {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, []);
    }
    const list = this.handlers.get(eventName)!;
    list.push(handler);

    return () => {
      const idx = list.indexOf(handler);
      if (idx > -1) list.splice(idx, 1);
    };
  }

  async publish<T = any>(eventName: string, payload: T, correlationId?: string): Promise<void> {
    const event: IDomainEvent<T> = {
      eventName,
      occurredAt: new Date().toISOString(),
      payload,
      correlationId: correlationId || `corr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };

    const listeners = this.handlers.get(eventName) || [];
    for (const listener of listeners) {
      try {
        await Promise.resolve(listener(event));
      } catch (err) {
        console.error(`[EventBus] Error handling event ${eventName}:`, err);
      }
    }
  }
}

export const domainEventBus = DomainEventBus.getInstance();

export const DOMAIN_EVENTS = {
  TRANSACTION_CREATED: 'transaction.created',
  TRANSACTION_STATUS_UPDATED: 'transaction.status.updated',
  CASHBACK_CALCULATED: 'cashback.calculated',
  LEDGER_ENTRY_RECORDED: 'ledger.entry.recorded',
  PAYOUT_REQUESTED: 'payout.requested',
  PAYOUT_PROCESSED: 'payout.processed',
  FRAUD_SUSPECTED: 'fraud.suspected',
  NOTIFICATION_REQUESTED: 'notification.requested',
  SETTLEMENT_RECONCILED: 'settlement.reconciled',
} as const;
