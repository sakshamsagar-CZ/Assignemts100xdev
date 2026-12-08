const express = require('express');
const app = express();
app.use(express.json());

let todos = [];
let nextId = 1;

app.get('/todos', (req, res) => res.status(200).json(todos));
app.get('/todos/:id', (req, res) => {
  const todo = todos.find(item => item.id === Number(req.params.id));
  return todo ? res.status(200).json(todo) : res.sendStatus(404);
});
app.post('/todos', (req, res) => {
  const { title, description } = req.body || {};
  if (typeof title !== 'string' || typeof description !== 'string') return res.status(400).json({ error: 'title and description are required' });
  const todo = { id: nextId++, title, description, ...(typeof req.body.completed === 'boolean' ? { completed: req.body.completed } : {}) };
  todos.push(todo);
  res.status(201).json({ id: todo.id });
});
app.put('/todos/:id', (req, res) => {
  const todo = todos.find(item => item.id === Number(req.params.id));
  if (!todo) return res.sendStatus(404);
  if (typeof req.body.title === 'string') todo.title = req.body.title;
  if (typeof req.body.description === 'string') todo.description = req.body.description;
  if (typeof req.body.completed === 'boolean') todo.completed = req.body.completed;
  res.status(200).json(todo);
});
app.delete('/todos/:id', (req, res) => {
  const index = todos.findIndex(item => item.id === Number(req.params.id));
  if (index < 0) return res.sendStatus(404);
  todos.splice(index, 1);
  res.sendStatus(200);
});
app.use((req, res) => res.sendStatus(404));
module.exports = app;
