import React, { useState, useEffect } from 'react';
import { TrackingModal } from '../../components/TrackingModal';
import { Merchant } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

export const TrackingMFE: React.FC = () => {
  const [activeMerchant, setActiveMerchant] = useState<Merchant | null>(null);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe<Merchant>(MFE_EVENTS.OPEN_TRACKING, (merchant) => {
      setActiveMerchant(merchant);
    });
    return unsubscribe;
  }, []);

  const handleSimulatePurchase = async (
    merchantId: string,
    gmv: number,
    clickId: string,
    paymentMethod?: string,
    paymentLabel?: string
  ) => {
    const res = await fetch('/api/v1/tracking/simulate-purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantId,
        gmv,
        clickId,
        paymentMethod: paymentMethod || 'instant',
        paymentLabel: paymentLabel || 'Thanh toán luôn (VietQR 24/7)',
      }),
    });
    if (res.ok) {
      eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
    }
  };

  if (!activeMerchant) return null;

  return (
    <TrackingModal
      merchant={activeMerchant}
      onClose={() => setActiveMerchant(null)}
      onSimulatePurchase={handleSimulatePurchase}
    />
  );
};
