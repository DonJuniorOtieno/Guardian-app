// src/app/app.component.ts

import {
  Component, signal, inject, ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmergencyService } from './services/emergency.service';
import { SosButtonComponent } from './components/sos-button/sos-button.component';
import { ContactListComponent } from './components/contact-list/contact-list.component';
import { AlertOverlayComponent } from './components/alert-overlay/alert-overlay.component';
import { AlertEvent } from './models/contact.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    SosButtonComponent,
    ContactListComponent,
    AlertOverlayComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {

  @ViewChild(SosButtonComponent) sosBtn!: SosButtonComponent;

  private svc = inject(EmergencyService);

  readonly overlayVisible  = signal(false);
  readonly lastAlertEvent  = signal<AlertEvent | null>(null);
  readonly statusMsg       = signal<{ text: string; type: 'ok' | 'err' | 'info' } | null>(null);
  readonly activeTab       = signal<'contacts' | 'history'>('contacts');
  readonly alerts          = this.svc.alerts;
  readonly contactCount    = this.svc.contactCount;

  private statusTimer: ReturnType<typeof setTimeout> | null = null;

  async onAlertTriggered(): Promise<void> {
    if (this.svc.contactCount() === 0) {
      this.showStatus('Add at least one contact before alerting.', 'err');
      this.sosBtn?.reset();
      return;
    }

    this.showStatus('Sending alert…', 'info');

    try {
      const event = await this.svc.triggerAlert();
      this.lastAlertEvent.set(event);
      this.overlayVisible.set(true);
      this.showStatus(`Alert sent to ${event.contactsNotified.length} contact(s).`, 'ok');
    } catch {
      this.showStatus('Failed to send alert. Call 911 immediately!', 'err');
    }
  }

  onOverlayDismissed(): void {
    this.overlayVisible.set(false);
    this.sosBtn?.reset();
  }

  setTab(tab: 'contacts' | 'history'): void {
    this.activeTab.set(tab);
  }

  private showStatus(text: string, type: 'ok' | 'err' | 'info'): void {
    if (this.statusTimer) clearTimeout(this.statusTimer);
    this.statusMsg.set({ text, type });
    this.statusTimer = setTimeout(() => this.statusMsg.set(null), 5000);
  }

  formatDate(d: Date): string {
    return new Date(d).toLocaleString([], {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}
