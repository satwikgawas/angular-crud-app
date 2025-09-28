import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { TodoService } from './services/todo.service';
import { Todo } from './models/todo.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container py-4">
      <h1 class="mb-4">
        <i class="fa fa-tasks me-2"></i>
        Angular 20 CRUD with LocalStorage
      </h1>

      <!-- Form -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mb-4">
        <div class="row g-2 align-items-end">
          <div class="col-md-4">
            <label class="form-label">Title</label>
            <input
              formControlName="title"
              class="form-control"
              placeholder="Title"
            />
          </div>
          <div class="col-md-6">
            <label class="form-label">Description</label>
            <input
              formControlName="description"
              class="form-control"
              placeholder="Description"
            />
          </div>
          <div class="col-md-2 d-grid">
            <button class="btn btn-primary" type="submit">
              <i class="fa" [ngClass]="editingId ? 'fa-save' : 'fa-plus'"></i>
              {{ editingId ? ' Save' : ' Add' }}
            </button>
            <button
              *ngIf="editingId"
              type="button"
              class="btn btn-secondary mt-2"
              (click)="cancelEdit()"
            >
              <i class="fa fa-times"></i> Cancel
            </button>
          </div>
        </div>
      </form>

      <!-- Empty state -->
      <div *ngIf="todos.length === 0" class="alert alert-warning">
        <i class="fa fa-exclamation-triangle"></i>
        कोणतीही नोंदी नाहीत — नवीन नोंद जोडा.
      </div>

      <!-- List -->
      <ul class="list-group">
        <li
          *ngFor="let t of todos"
          class="list-group-item d-flex justify-content-between align-items-start"
        >
          <div class="ms-2 me-auto">
            <div class="fw-bold">
              <input
                type="checkbox"
                [checked]="t.completed"
                (change)="toggle(t)"
                class="form-check-input me-2"
              />
              <span [ngClass]="{ 'text-decoration-line-through': t.completed }">
                <i
                  class="fa"
                  [ngClass]="
                    t.completed
                      ? 'fa-check-circle text-success'
                      : 'fa-circle text-muted'
                  "
                ></i>
                {{ t.title }}
              </span>
            </div>
            <div>
              <small class="text-muted">{{ t.description }}</small>
            </div>
          </div>
          <div class="btn-group">
            <button
              class="btn btn-sm btn-outline-secondary"
              (click)="startEdit(t)"
            >
              <i class="fa fa-edit"></i>
            </button>
            <button
              class="btn btn-sm btn-outline-danger"
              (click)="deleteTodo(t.id)"
            >
              <i class="fa fa-trash"></i>
            </button>
          </div>
        </li>
      </ul>
    </div>
  `,
  styles: [
    `
      .text-decoration-line-through {
        text-decoration: line-through;
      }
    `,
  ],
})
export class AppComponent {
  private todoService = inject(TodoService);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    title: [''],
    description: [''],
  });

  todos: Todo[] = [];
  editingId: string | null = null;

  constructor() {
    this.load();
  }

  load() {
    this.todos = this.todoService.getAll();
  }

  onSubmit() {
    const val = this.form.value;
    const title = (val.title || '').toString().trim();
    if (!title) {
      // साधी वैधता
      return;
    }

    if (this.editingId) {
      this.todoService.update(this.editingId, {
        title,
        description: val.description || '',
      });
      this.cancelEdit();
    } else {
      this.todoService.create({ title, description: val.description || '' });
      this.form.reset();
    }
    this.load();
  }

  startEdit(todo: Todo) {
    this.editingId = todo.id;
    this.form.setValue({
      title: todo.title,
      description: todo.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingId = null;
    this.form.reset();
  }

  deleteTodo(id: string) {
    if (confirm('Delete this item?')) {
      this.todoService.delete(id);
      this.load();
    }
  }

  toggle(todo: Todo) {
    this.todoService.toggle(todo.id);
    this.load();
  }
}
