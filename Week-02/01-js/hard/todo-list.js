class Todo {
  constructor() { this.todos = []; }
  add(todo) { this.todos.push(todo); }
  remove(index) { if (Number.isInteger(index) && index >= 0 && index < this.todos.length) this.todos.splice(index, 1); }
  update(index, updatedTodo) { if (Number.isInteger(index) && index >= 0 && index < this.todos.length) this.todos[index] = updatedTodo; }
  getAll() { return [...this.todos]; }
  get(index) { return Number.isInteger(index) && index >= 0 && index < this.todos.length ? this.todos[index] : null; }
  clear() { this.todos = []; }
}
module.exports = Todo;
