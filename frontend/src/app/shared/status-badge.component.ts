import { Component, Input } from '@angular/core';

/**
 * Renders a coloured badge for a status or an active/inactive flag.
 */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge rounded-pill text-bg-{{ color }}">{{ label }}</span>`
})
export class StatusBadgeComponent {
  @Input() status?: string | null;
  @Input() active?: boolean | null;

  get label(): string {
    if (this.active !== undefined && this.active !== null) {
      return this.active ? 'Active' : 'Inactive';
    }
    return this.status ?? '-';
  }

  get color(): string {
    if (this.active !== undefined && this.active !== null) {
      return this.active ? 'success' : 'secondary';
    }
    switch (this.status) {
      case 'ACTIVE':
      case 'ENROLLED':
      case 'RUNNING':
      case 'COMPLETED':
        return 'success';
      case 'PLANNED':
      case 'WAITLISTED':
        return 'warning';
      case 'CANCELLED':
      case 'WITHDRAWN':
      case 'INACTIVE':
        return 'secondary';
      default:
        return 'info';
    }
  }
}
