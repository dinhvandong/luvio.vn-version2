import React, { useState, useEffect } from 'react';
import { WalletModal } from '../../components/WalletModal';
import { User, UserBalances, Transaction, LedgerEntry, PayoutRequest } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

interface WalletMFEProps {
  user: User | null;
  balances: UserBalances | null;
  transactions: Transaction[];
  ledgerEntries: LedgerEntry[];
  payouts: PayoutRequest[];
  onRefresh: () => void;
}

export const WalletMFE: React.FC<WalletMFEProps> = ({
  user,
  balances,
  transactions,
  ledgerEntries,
  payouts,
  onRefresh,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(MFE_EVENTS.OPEN_WALLET, () => {
      setIsOpen(true);
    });
    return unsubscribe;
  }, []);

  const handleRequestPayout = async (
    amount: number,
    bankName: string,
    accountNumber: string,
    accountName: string
  ) => {
    const res = await fetch('/api/v1/payouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, bankName, accountNumber, accountName }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Lỗi khi tạo yêu cầu rút tiền');
    }

    eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
  };

  if (!isOpen) return null;

  return (
    <WalletModal
      user={user}
      balances={balances}
      transactions={transactions}
      ledgerEntries={ledgerEntries}
      payouts={payouts}
      onClose={() => setIsOpen(false)}
      onRequestPayout={handleRequestPayout}
      onRefresh={onRefresh}
    />
  );
};
