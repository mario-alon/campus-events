import { CanDeactivateFn } from '@angular/router';
import { EventForm } from './event-form/event-form';

export const unsavedChangesGuard: CanDeactivateFn<EventForm> = (component) =>
  component.canLeave();
