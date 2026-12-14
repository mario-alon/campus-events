import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CampusEvent } from '../campus-event';
import { EventApi, Stats } from '../event-api';
import { EventCard } from '../event-card/event-card';

@Component({
  imports: [EventCard, RouterLink],
  selector: 'app-event-list',
  styleUrl: './event-list.css',
  templateUrl: './event-list.html',
})
export class EventList {
  private api = inject(EventApi);

  events = signal<CampusEvent[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  search = signal('');
  stats = signal<Stats | null>(null);

  constructor() {
    this.load();
    this.api.getStats().subscribe((stats) => this.stats.set(stats));
  }

  onSearch(text: string) {
    this.search.set(text);
    this.load();
  }

  private load() {
    this.api.getAll(this.search()).subscribe({
      next: (events) => {
        this.events.set(events);
        this.error.set(null);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load events. Is the server running?');
        this.loading.set(false);
      },
    });
  }
}
