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
function getUserByUsername(username) {
  return dataUser.find(u => u.username === username && !u.isDeleted) || null;
}

// GET /api/v1/users
router.get('/', function (req, res) {
  return res.json(dataUser.filter(u => !u.isDeleted));
});

// GET /api/v1/users/:id  (id here = username)
router.get('/:id', function (req, res) {
  const user = getUserByUsername(req.params.id);
  if (!user) return res.status(404).json({ message: 'USER NOT FOUND' });
  return res.json(user);
});

// POST /api/v1/users
// body: { username, password, email, fullName, avatarUrl, status, loginCount, roleId }
router.post('/', function (req, res) {
  const {
    username,
    password,
    email,
    fullName,
    avatarUrl,
    status,
    loginCount,
    roleId
  } = req.body || {};

  if (!username || !password || !email || !fullName || !roleId) {
    return res.status(400).json({
      message: 'username, password, email, fullName, roleId are required'
    });
  }

  const existed = dataUser.find(u => u.username === username && !u.isDeleted);
  if (existed) return res.status(409).json({ message: 'USERNAME EXISTS' });

  const role = getRoleById(roleId);
  if (!role) return res.status(404).json({ message: 'ROLE NOT FOUND' });

  const newUser = {
    username,
    password,
    email,
    fullName,
    avatarUrl: avatarUrl || 'https://i.sstatic.net/l60Hf.png',
    status: typeof status === 'boolean' ? status : true,
    loginCount: Number.isFinite(Number(loginCount)) ? Number(loginCount) : 0,
    role: {
      id: role.id,
      name: role.name,
      description: role.description
    },
    creationAt: nowISO(),
    updatedAt: nowISO(),
    isDeleted: false
  };

  dataUser.push(newUser);
  return res.status(201).json(newUser);
});

// PUT /api/v1/users/:id  (id here = username)
router.put('/:id', function (req, res) {
  const user = getUserByUsername(req.params.id);
  if (!user) return res.status(404).json({ message: 'USER NOT FOUND' });

  const {
    password,
    email,
    fullName,
    avatarUrl,
    status,
    loginCount,
    roleId
  } = req.body || {};

  if (typeof password === 'string') user.password = password;
  if (typeof email === 'string') user.email = email;
  if (typeof fullName === 'string') user.fullName = fullName;
  if (typeof avatarUrl === 'string') user.avatarUrl = avatarUrl;
  if (typeof status === 'boolean') user.status = status;
  if (Number.isFinite(Number(loginCount))) user.loginCount = Number(loginCount);

  if (typeof roleId === 'string') {
    const role = getRoleById(roleId);
    if (!role) return res.status(404).json({ message: 'ROLE NOT FOUND' });
    user.role = {
      id: role.id,
      name: role.name,
      description: role.description
    };
  }

  user.updatedAt = nowISO();
  return res.json(user);
});

// DELETE /api/v1/users/:id  (soft delete)
router.delete('/:id', function (req, res) {
  const user = getUserByUsername(req.params.id);
  if (!user) return res.status(404).json({ message: 'USER NOT FOUND' });

  user.isDeleted = true;
  user.updatedAt = nowISO();
  return res.json({ message: 'DELETED', user });
});

module.exports = router;
