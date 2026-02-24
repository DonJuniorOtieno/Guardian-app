// src/app/components/alert-overlay/alert-overlay.component.ts

import {
  Component, Input, Output, EventEmitter,
  OnChanges, SimpleChanges, signal, ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertEvent } from '../../models/contact.model';

@Component({
  selector: 'app-alert-overlay',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert-overlay.component.html',
  styleUrls: ['./alert-overlay.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertOverlayComponent implements OnChanges {
  @Input() visible = false;
  @Input() alertEvent: AlertEvent | null = null;
  @Output() dismissed = new EventEmitter<void>();

  readonly countdown = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) {
      this.startCountdown();
    }
  }

  private startCountdown(): void {
    this.countdown.set(30);
    this.timer = setInterval(() => {
      const c = this.countdown() - 1;
      this.countdown.set(c);
      if (c <= 0) this.stopCountdown();
    }, 1000);
  }

  private stopCountdown(): void {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }

  dismiss(): void {
    this.stopCountdown();
    this.dismissed.emit();
  }

  get mapsUrl(): string | null {
    if (!this.alertEvent?.latitude || !this.alertEvent?.longitude) return null;
    return `https://maps.google.com/?q=${this.alertEvent.latitude},${this.alertEvent.longitude}`;
  }

  get formattedTime(): string {
    if (!this.alertEvent) return '';
    return this.alertEvent.triggeredAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  get notifiedCount(): number {
    return this.alertEvent?.contactsNotified.length ?? 0;
  }
}
