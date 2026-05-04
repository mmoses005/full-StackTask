const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(session({
    secret: 'secretkey',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        sameSite: 'lax'
    }
}));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Set your MySQL password
    database: 'SIMS'
});

db.connect((err) => {
    if (err) throw err;
    console.log('Connected to MySQL');
});

// Login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err });
        if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
        req.session.userId = user.id;
        res.json({ message: 'Logged in' });
    });
});

// Register
app.post('/register', async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Username and password are required' });
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashedPassword, role || 'user'], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ id: result.insertId });
    });
});

// Logout
app.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out' });
});

// Middleware to check login
const requireLogin = (req, res, next) => {
    if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' });
    next();
};

// Spare Parts CRUD
app.post('/spare-parts', (req, res) => {
    const { name, category, quantity, unit_price, total_price } = req.body;
    db.query('INSERT INTO Spare_Part (name, category, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
        [name, category, quantity, unit_price, total_price], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ id: result.insertId });
    });
});

// Stock In
app.post('/stock-in', (req, res) => {
    console.log('Stock-in request body:', req.body);
    const { spare_part_id, stock_in_quantity, stock_in_date } = req.body;

    if (!spare_part_id || !stock_in_quantity || !stock_in_date) {
        console.log('Missing required fields:', { spare_part_id, stock_in_quantity, stock_in_date });
        return res.status(400).json({ error: 'Missing required fields' });
    }

    db.query('INSERT INTO Stock_In (spare_part_id, stock_in_quantity, stock_in_date) VALUES (?, ?, ?)',
        [spare_part_id, stock_in_quantity, stock_in_date], (err, result) => {
        if (err) {
            console.log('Database error:', err);
            return res.status(500).json({ error: err.message });
        }
        console.log('Stock-in inserted successfully:', result.insertId);
        res.json({ id: result.insertId });
    });
});

// Stock Out CRUD
app.post('/stock-out', requireLogin, (req, res) => {
  const { spare_part_id, stock_out_quantity, stock_out_unit_price, stock_out_total_price, stock_out_date } = req.body;
  if (!spare_part_id || !stock_out_quantity || !stock_out_unit_price || !stock_out_total_price || !stock_out_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  db.query(
    'INSERT INTO Stock_Out (spare_part_id, stock_out_quantity, stock_out_unit_price, stock_out_total_price, stock_out_date) VALUES (?, ?, ?, ?, ?)',
    [spare_part_id, stock_out_quantity, stock_out_unit_price, stock_out_total_price, stock_out_date],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId });
    }
  );
});

app.get('/stock-out', requireLogin, (req, res) => {
  db.query('SELECT * FROM Stock_Out ORDER BY stock_out_date DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.put('/stock-out/:id', requireLogin, (req, res) => {
  const { id } = req.params;
  const { spare_part_id, stock_out_quantity, stock_out_unit_price, stock_out_total_price, stock_out_date } = req.body;
  if (!spare_part_id || !stock_out_quantity || !stock_out_unit_price || !stock_out_total_price || !stock_out_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  db.query(
    'UPDATE Stock_Out SET spare_part_id = ?, stock_out_quantity = ?, stock_out_unit_price = ?, stock_out_total_price = ?, stock_out_date = ? WHERE id = ?',
    [spare_part_id, stock_out_quantity, stock_out_unit_price, stock_out_total_price, stock_out_date, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Updated successfully' });
    }
  );
});

app.delete('/stock-out/:id', requireLogin, (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM Stock_Out WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Deleted successfully' });
  });
});

// Reports
app.get('/reports/stock-out/daily/:date', requireLogin, (req, res) => {
    const { date } = req.params;
    db.query('SELECT * FROM Stock_Out WHERE stock_out_date = ?', [date], (err, results) => {
        if (err) return res.status(500).json({ error: err });
        res.json(results);
    });
});

app.get('/reports/stock-status/daily/:date', requireLogin, (req, res) => {
    const { date } = req.params;
    // This is complex, need to calculate remaining quantity
    // For simplicity, select spare parts with their stock in and out
    db.query(`
        SELECT sp.name, sp.quantity as stored_quantity,
               COALESCE(SUM(si.stock_in_quantity), 0) as total_in,
               COALESCE(SUM(so.stock_out_quantity), 0) as total_out,
               (sp.quantity + COALESCE(SUM(si.stock_in_quantity), 0) - COALESCE(SUM(so.stock_out_quantity), 0)) as remaining
        FROM Spare_Part sp
        LEFT JOIN Stock_In si ON sp.id = si.spare_part_id AND si.stock_in_date <= ?
        LEFT JOIN Stock_Out so ON sp.id = so.spare_part_id AND so.stock_out_date <= ?
        GROUP BY sp.id
    `, [date, date], (err, results) => {
        if (err) return res.status(500).json({ error: err });
        res.json(results);
    });
});

app.listen(5000, () => {
    console.log('Server running on port 5000');
});