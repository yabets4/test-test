let nextId = 2;
const items = [
  { id: 1, name: 'Sample Item', description: 'A sample in-memory item' }
];

export function getAll(req, res) {
  res.json(items);
}

export function getById(req, res) {
  const id = parseInt(req.params.id, 10);
  const item = items.find(i => i.id === id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
}

export function create(req, res) {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const item = { id: nextId++, name, description: description || '' };
  items.push(item);
  res.status(201).json(item);
}

export function update(req, res) {
  const id = parseInt(req.params.id, 10);
  const item = items.find(i => i.id === id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const { name, description } = req.body;
  if (name) item.name = name;
  if (typeof description !== 'undefined') item.description = description;
  res.json(item);
}

export function remove(req, res) {
  const id = parseInt(req.params.id, 10);
  const idx = items.findIndex(i => i.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });
  const deleted = items.splice(idx, 1);
  res.json({ deleted: deleted[0] });
}

