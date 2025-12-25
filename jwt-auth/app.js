
require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.post('/register', async (req, res) => {
  const hash = await bcrypt.hash(req.body.password, 10);
  await db.query(
    "INSERT INTO users(username,password,role) VALUES(?,?,?)",
    [req.body.username, hash, 'user']
  );
  res.json({ message: 'Registered' });
});

app.post('/login', async (req, res) => {
  const [rows] = await db.query("SELECT * FROM users WHERE username=?", [req.body.username]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(req.body.password, user.password)))
    return res.sendStatus(401);

  const token = jwt.sign(
    { id: user.id, role: user.role, login_time: new Date(), ip: req.ip },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  await db.query("INSERT INTO tokens(user_id,token) VALUES(?,?)", [user.id, token]);
  res.json({ token });
});

function auth(req, res, next) {
  try {
    req.user = jwt.verify(req.headers.authorization, process.env.JWT_SECRET);
    next();
  } catch {
    res.sendStatus(403);
  }
}

app.get('/admin', auth, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  res.json({ message: 'Welcome admin' });
});

app.listen(3001, () => console.log('JWT server running'));
