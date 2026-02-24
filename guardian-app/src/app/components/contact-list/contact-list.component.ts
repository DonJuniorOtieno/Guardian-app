// src/app/components/contact-list/contact-list.component.ts

import {
  Component, signal, computed,
  inject, ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmergencyService } from '../../services/emergency.service';
import { Contact } from '../../models/contact.model';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-list.component.html',
  styleUrls: ['./contact-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactListComponent {

  private svc = inject(EmergencyService);

  readonly contacts  = this.svc.contacts;
  readonly showForm  = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly formError = signal('');

  form = { name: '', phone: '', relation: '' };

  openAdd(): void {
    this.editingId.set(null);
    this.form = { name: '', phone: '', relation: '' };
    this.formError.set('');
    this.showForm.set(true);
  }

  openEdit(contact: Contact): void {
    this.editingId.set(contact.id);
    this.form = { name: contact.name, phone: contact.phone, relation: contact.relation };
    this.formError.set('');
    this.showForm.set(true);
  }

  cancel(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.formError.set('');
  }

  save(): void {
    const { name, phone, relation } = this.form;
    if (!name.trim()) { this.formError.set('Name is required.'); return; }
    if (!phone.trim()) { this.formError.set('Phone number is required.'); return; }

    const id = this.editingId();
    if (id) {
      this.svc.updateContact(id, { name: name.trim(), phone: phone.trim(), relation: relation.trim() });
    } else {
      this.svc.addContact({ name: name.trim(), phone: phone.trim(), relation: relation.trim() });
    }

    this.cancel();
  }

  remove(id: string, name: string): void {
    if (confirm(`Remove ${name} from emergency contacts?`)) {
      this.svc.removeContact(id);
    }
  }

  callContact(phone: string): void {
    window.open(`tel:${phone}`);
  }

  priorityLabel(p: number): string {
    return p === 1 ? 'PRIMARY' : p === 2 ? 'SECONDARY' : `#${p}`;
  }

  trackById(_: number, c: Contact): string { return c.id; }
}
