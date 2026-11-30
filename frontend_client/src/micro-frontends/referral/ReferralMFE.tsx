import React, { useState, useEffect } from 'react';
import { ReferralModal } from '../../components/ReferralModal';
import { User, Transaction } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

interface ReferralMFEProps {
  user: User | null;
  transactions: Transaction[];
}

export const ReferralMFE: React.FC<ReferralMFEProps> = ({ user, transactions }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(MFE_EVENTS.OPEN_REFERRAL, () => {
      if (!user) {
        eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'login');
        return;
      }
      setIsOpen(true);
    });
    return unsubscribe;
  }, [user]);

  if (!isOpen || !user) return null;

  const referralHistory = transactions.filter((t) => t.referrerId === user?._id);

  return (
    <ReferralModal
      user={user}
      onClose={() => setIsOpen(false)}
      referralHistory={referralHistory}
    />
  );
};
