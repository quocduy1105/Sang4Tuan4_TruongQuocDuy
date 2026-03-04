var express = require('express');
var router = express.Router();

const { dataRole, dataUser } = require('../utils/data2');

// Helpers
function nowISO() {
  return new Date().toISOString();
}
function getRoleById(id) {
  return dataRole.find(r => r.id === id && !r.isDeleted) || null;
}
function nextRoleId() {
  // ids like r1, r2...
  const nums = dataRole
    .map(r => (typeof r.id === 'string' && r.id.startsWith('r')) ? parseInt(r.id.slice(1), 10) : NaN)
    .filter(n => Number.isFinite(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `r${next}`;
}

// GET /api/v1/roles
router.get('/', function (req, res) {
  return res.json(dataRole.filter(r => !r.isDeleted));
});

// GET /api/v1/roles/:id
router.get('/:id', function (req, res) {
  const role = getRoleById(req.params.id);
  if (!role) return res.status(404).json({ message: 'ROLE NOT FOUND' });
  return res.json(role);
});

// GET /api/v1/roles/:id/users  -> all users in role
router.get('/:id/users', function (req, res) {
  const role = getRoleById(req.params.id);
  if (!role) return res.status(404).json({ message: 'ROLE NOT FOUND' });

  const users = dataUser.filter(u => !u.isDeleted && u.role && u.role.id === role.id);
  return res.json(users);
});

// POST /api/v1/roles
router.post('/', function (req, res) {
  const { name, description } = req.body || {};
  if (!name || !description) {
    return res.status(400).json({ message: 'name & description are required' });
  }

  const newRole = {
    id: nextRoleId(),
    name,
    description,
    creationAt: nowISO(),
    updatedAt: nowISO(),
    isDeleted: false
  };
  dataRole.push(newRole);
  return res.status(201).json(newRole);
});

// PUT /api/v1/roles/:id
router.put('/:id', function (req, res) {
  const role = getRoleById(req.params.id);
  if (!role) return res.status(404).json({ message: 'ROLE NOT FOUND' });

  const { name, description } = req.body || {};
  if (typeof name === 'string') role.name = name;
  if (typeof description === 'string') role.description = description;
  role.updatedAt = nowISO();

  // Optional: also sync embedded role info in users
  dataUser.forEach(u => {
    if (!u.isDeleted && u.role && u.role.id === role.id) {
      u.role.name = role.name;
      u.role.description = role.description;
    }
  });

  return res.json(role);
});

// DELETE /api/v1/roles/:id  (soft delete)
router.delete('/:id', function (req, res) {
  const role = getRoleById(req.params.id);
  if (!role) return res.status(404).json({ message: 'ROLE NOT FOUND' });

  role.isDeleted = true;
  role.updatedAt = nowISO();
  return res.json({ message: 'DELETED', role });
});

module.exports = router;
