import React, { useState, useEffect } from 'react';
import { PartnerModal } from '../../components/PartnerModal';
import { Merchant, Transaction } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

interface MerchantMFEProps {
  merchants: Merchant[];
  transactions: Transaction[];
}

export const MerchantMFE: React.FC<MerchantMFEProps> = ({ merchants, transactions }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const unsubs = [
      eventBus.subscribe(MFE_EVENTS.OPEN_WEBHOOK_SIMULATOR, () => {
        setIsOpen(true);
      }),
    ];
    return () => unsubs.forEach(u => u());
  }, []);

  const handleSimulateWebhook = async (merchantId: string, gmv: number, orderId: string) => {
    const res = await fetch('/api/v1/tracking/simulate-purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ merchantId, gmv, orderId }),
    });

    if (res.ok) {
      eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
    }
  };

  if (!isOpen) return null;

  return (
    <PartnerModal
      merchants={merchants}
      transactions={transactions}
      onClose={() => setIsOpen(false)}
      onSimulateWebhook={handleSimulateWebhook}
    />
  );
};
