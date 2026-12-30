import { Component, OnInit, inject, input, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EventApi } from '../event-api';

function futureDate(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) {
    return null; // empty: Validators.required takes care of that
  }
  return new Date(value).getTime() > Date.now() ? null : { past: true };
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-event-form',
  styleUrl: './event-form.css',
  templateUrl: './event-form.html',
})
export class EventForm implements OnInit {
  private api = inject(EventApi);
  private router = inject(Router);

  id = input<string>();
  serverError = signal<string | null>(null);
  saving = signal(false);

  form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    date: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, futureDate],
    }),
    location: new FormControl('', { nonNullable: true }),
    capacity: new FormControl(20, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
  });

  ngOnInit() {
    const id = this.id();
    if (id) {
      this.api.getOne(Number(id)).subscribe((event) => {
        this.form.setValue({
          title: event.title,
          description: event.description,
          date: event.date,
          location: event.location,
          capacity: event.capacity,
        });
      });
    }
  }

  canLeave(): boolean {
    return !this.form.dirty || confirm('You have unsaved changes. Leave anyway?');
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.serverError.set(null);

    const data = this.form.getRawValue();
    const id = this.id();
    const request = id ? this.api.update(Number(id), data) : this.api.create(data);

    request.subscribe({
      next: (event) => {
        this.form.markAsPristine();
        this.router.navigate(['/events', event.id]);
      },
      error: (err) => {
        this.serverError.set(err.error?.error ?? 'Something went wrong. Try again.');
        this.saving.set(false);
      },
    });
  }
}