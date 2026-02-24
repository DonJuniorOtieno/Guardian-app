// src/app/models/contact.model.ts

export interface Contact {
  id: string;
  name: string;
  phone: string;
  relation: string;
  priority: number; // 1 = primary, 2 = secondary, etc.
}

export interface AlertEvent {
  id: string;
  triggeredAt: Date;
  latitude: number | null;
  longitude: number | null;
  contactsNotified: string[];
  status: 'sent' | 'failed' | 'pending';
}
