// src/app/components/sos-button/sos-button.component.ts

import {
  Component, Output, EventEmitter, signal,
  OnDestroy, HostListener, ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sos-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sos-button.component.html',
  styleUrls: ['./sos-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosButtonComponent implements OnDestroy {

  @Output() alertTriggered = new EventEmitter<void>();

  readonly HOLD_MS = 1800;
  readonly pressing = signal(false);
  readonly progress = signal(0);
  readonly fired    = signal(false);

  private holdTimer: ReturnType<typeof setTimeout> | null = null;
  private progressInterval: ReturnType<typeof setInterval> | null = null;
  private startTime = 0;

  // ── Mouse & Touch ─────────────────────────────────────────────────────────

  onPressStart(event: Event): void {
    event.preventDefault();
    if (this.fired()) return;
    this.pressing.set(true);
    this.startTime = Date.now();
    this.progress.set(0);

    this.progressInterval = setInterval(() => {
      const elapsed = Date.now() - this.startTime;
      this.progress.set(Math.min((elapsed / this.HOLD_MS) * 100, 100));
    }, 16);

    this.holdTimer = setTimeout(() => {
      this.clearTimers();
      this.pressing.set(false);
      this.fired.set(true);
      this.progress.set(100);
      this.alertTriggered.emit();
    }, this.HOLD_MS);
  }

  onPressEnd(): void {
    if (this.fired()) return;
    this.clearTimers();
    this.pressing.set(false);
    this.progress.set(0);
  }

  reset(): void {
    this.fired.set(false);
    this.progress.set(0);
    this.pressing.set(false);
  }

  get circumference(): number { return 2 * Math.PI * 88; }

  get strokeDashoffset(): number {
    return this.circumference - (this.progress() / 100) * this.circumference;
  }

  get labelText(): string {
    if (this.fired()) return 'SENT';
    if (this.pressing()) return 'HOLD...';
    return 'SOS';
  }

  get subText(): string {
    if (this.fired()) return 'Alert dispatched';
    if (this.pressing()) return 'Release to cancel';
    return 'Hold 1.8s to activate';
  }

  private clearTimers(): void {
    if (this.holdTimer)       { clearTimeout(this.holdTimer);          this.holdTimer = null; }
    if (this.progressInterval){ clearInterval(this.progressInterval);  this.progressInterval = null; }
  }

  @HostListener('window:blur')
  onBlur(): void { this.onPressEnd(); }

  ngOnDestroy(): void { this.clearTimers(); }
}
