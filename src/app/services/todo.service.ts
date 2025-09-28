import { Injectable } from '@angular/core';
import { Todo } from '../models/todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private storageKey = 'todos_v1';

  private generateId(): string {
    try {
      // modern browsers
      return (crypto as any).randomUUID();
    } catch {
      // fallback
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    }
  }

  getAll(): Todo[] {
    const raw = localStorage.getItem(this.storageKey);
    return raw ? (JSON.parse(raw) as Todo[]) : [];
  }

  private saveAll(todos: Todo[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(todos));
  }

  create(data: { title: string; description?: string }): Todo {
    const todos = this.getAll();
    const newTodo: Todo = {
      id: this.generateId(),
      title: data.title,
      description: data.description || '',
      completed: false,
      createdAt: Date.now(),
    };
    todos.unshift(newTodo);
    this.saveAll(todos);
    return newTodo;
  }

  update(id: string, changes: Partial<Todo>): Todo | null {
    const todos = this.getAll();
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    todos[idx] = { ...todos[idx], ...changes };
    this.saveAll(todos);
    return todos[idx];
  }

  delete(id: string) {
    const todos = this.getAll();
    const filtered = todos.filter((t) => t.id !== id);
    this.saveAll(filtered);
  }

  toggle(id: string): Todo | null {
    const todos = this.getAll();
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    todos[idx].completed = !todos[idx].completed;
    this.saveAll(todos);
    return todos[idx];
  }
}
