const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors()); // Autoriser le frontend à nous parler
app.use(express.json());

// Connexion DB avec retry (résilience au démarrage)
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: 5432,
});

// Table de base pour le TP
const initDB = async () => {
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS items (id SERIAL PRIMARY KEY, name TEXT)');
    console.log("Table 'items' vérifiée/créée.");
  } catch (err) {
    console.error("Erreur DB (nouvel essai dans 5s):", err.message);
    setTimeout(initDB, 5000);
  }
};
initDB();

// Routes CRUD
app.get('/api/items', async (req, res) => {
  const result = await pool.query('SELECT * FROM items');
  res.json(result.rows);
});

app.post('/api/items', async (req, res) => {
  const { name } = req.body;
  const result = await pool.query('INSERT INTO items (name) VALUES ($1) RETURNING *', [name]);
  res.json(result.rows);
});

// Probes pour Kubernetes
app.get('/healthz', (req, res) => res.send('OK'));

app.listen(3000, () => console.log('Backend listening on port 3000'));