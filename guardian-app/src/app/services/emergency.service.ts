// src/app/services/emergency.service.ts

import { Injectable, signal, computed } from '@angular/core';
import { Contact, AlertEvent } from '../models/contact.model';

const CONTACTS_KEY = 'guardian_contacts';
const ALERTS_KEY   = 'guardian_alerts';

@Injectable({ providedIn: 'root' })
export class EmergencyService {

  // ── Reactive State (Angular 17 Signals) ──────────────────────────────────
  private _contacts = signal<Contact[]>(this.loadContacts());
  private _alerts   = signal<AlertEvent[]>(this.loadAlerts());
  private _alerting = signal(false);

  readonly contacts  = this._contacts.asReadonly();
  readonly alerts    = this._alerts.asReadonly();
  readonly alerting  = this._alerting.asReadonly();
  readonly contactCount = computed(() => this._contacts().length);

  // ── Contact Management ────────────────────────────────────────────────────

  addContact(contact: Omit<Contact, 'id' | 'priority'>): void {
    const existing = this._contacts();
    const newContact: Contact = {
      ...contact,
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      priority: existing.length + 1,
    };
    const updated = [...existing, newContact];
    this._contacts.set(updated);
    this.saveContacts(updated);
  }

  removeContact(id: string): void {
    const updated = this._contacts()
      .filter(c => c.id !== id)
      .map((c, i) => ({ ...c, priority: i + 1 }));
    this._contacts.set(updated);
    this.saveContacts(updated);
  }

  updateContact(id: string, patch: Partial<Contact>): void {
    const updated = this._contacts().map(c =>
      c.id === id ? { ...c, ...patch } : c
    );
    this._contacts.set(updated);
    this.saveContacts(updated);
  }

  // ── Alert Trigger ─────────────────────────────────────────────────────────

  async triggerAlert(): Promise<AlertEvent> {
    this._alerting.set(true);

    const location = await this.getLocation();
    const contacts = this._contacts();

    const event: AlertEvent = {
      id: `a_${Date.now()}`,
      triggeredAt: new Date(),
      latitude:  location?.latitude  ?? null,
      longitude: location?.longitude ?? null,
      contactsNotified: contacts.map(c => c.phone),
      status: 'pending',
    };

    try {
      // ── Wire up your notification service here ─────────────────────────
      // Option A — Twilio SMS:
      // await fetch('https://your-api.vercel.app/api/alert', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ contacts, latitude: event.latitude, longitude: event.longitude }),
      // });

      // Option B — mailto fallback (opens email client):
      // const body = encodeURIComponent(`EMERGENCY ALERT\nLocation: ${event.latitude},${event.longitude}\nTime: ${event.triggeredAt}`);
      // contacts.forEach(c => window.open(`mailto:${c.email}?subject=EMERGENCY+ALERT&body=${body}`));

      // Option C — tel: dial primary contact
      // if (contacts[0]) window.open(`tel:${contacts[0].phone}`);

      event.status = 'sent';
      console.warn('🚨 GUARDIAN ALERT FIRED:', event);

    } catch (err) {
      event.status = 'failed';
      console.error('Alert failed:', err);
    }

    const updatedAlerts = [event, ...this._alerts()].slice(0, 20);
    this._alerts.set(updatedAlerts);
    this.saveAlerts(updatedAlerts);
    this._alerting.set(false);

    return event;
  }

  // ── Geolocation ───────────────────────────────────────────────────────────

  private getLocation(): Promise<GeolocationCoordinates | null> {
    return new Promise(resolve => {
      if (!navigator.geolocation) { resolve(null); return; }
      navigator.geolocation.getCurrentPosition(
        pos => resolve(pos.coords),
        ()  => resolve(null),
        { timeout: 5000, enableHighAccuracy: true }
      );
    });
  }

  // ── Persistence ───────────────────────────────────────────────────────────

  private loadContacts(): Contact[] {
    try {
      const raw = localStorage.getItem(CONTACTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }

  private saveContacts(contacts: Contact[]): void {
    try { localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts)); } catch {}
  }

  private loadAlerts(): AlertEvent[] {
    try {
      const raw = localStorage.getItem(ALERTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return parsed.map((a: AlertEvent) => ({ ...a, triggeredAt: new Date(a.triggeredAt) }));
    } catch { return []; }
  }

  private saveAlerts(alerts: AlertEvent[]): void {
    try { localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts)); } catch {}
  }
}
