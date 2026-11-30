import React, { useState, useEffect } from 'react';
import { AdminModal } from '../../components/AdminModal';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

interface AdminMFEProps {
  onRefreshAll: () => void;
}

export const AdminMFE: React.FC<AdminMFEProps> = ({ onRefreshAll }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(MFE_EVENTS.OPEN_ADMIN, () => {
      setIsOpen(true);
    });
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  return (
    <AdminModal
      onClose={() => setIsOpen(false)}
      onRefreshAll={() => {
        onRefreshAll();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
      }}
    />
  );
};
