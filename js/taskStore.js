import { Task } from "./task.js";

export class TaskStore {
  constructor() {
    this._tasks = [];
    this._loadFromLocal();
  }

  add(text) {
    const task = new Task(Date.now(), text);
    this._tasks.push(task);
    this._save();
    return task;
  }

  markDone(index1Based) {
    const task = this._getByIndex(index1Based);
    if (!task) return null;
    if (task.completed) return "already_done";
    task.completed = true;
    this._save();
    return task;
  }

  markUndone(index1Based) {
    const task = this._getByIndex(index1Based);
    if (!task) return null;
    if (!task.completed) return "already_undone";
    task.completed = false;
    this._save();
    return task;
  }

  delete(index1Based) {
    const idx = index1Based - 1;
    if (idx < 0 || idx >= this._tasks.length) return null;
    const removed = this._tasks.splice(idx, 1)[0];
    this._save();
    return removed;
  }

  getAll() {
    return this._tasks;
  }

  getCounts() {
    const total = this._tasks.length;
    const completed = this._tasks.filter((t) => t.completed).length;
    return { total, completed };
  }

  _getByIndex(index1Based) {
    const idx = index1Based - 1;
    return this._tasks[idx] ?? null;
  }

  _save() {
    localStorage.setItem("terminal_tasks", JSON.stringify(this._tasks));
  }

  _loadFromLocal() {
    const stored = localStorage.getItem("terminal_tasks");
    if (stored) {
      try {
        this._tasks = JSON.parse(stored);
      } catch (e) {
        console.warn("Failed to parse tasks from localStorage", e);
      }
    }
    if (this._tasks.length === 0) {
      this._tasks.push(
        new Task(Date.now() + 1, "Learn terminal commands"),
        new Task(Date.now() + 2, "Build a CLI todo app"),
      );
    }
  }
}
