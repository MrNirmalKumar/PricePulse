const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const INITIAL_PRODUCTS = [
  { id: 101, name: 'Fortune Mustard Oil (1L)', category: 'Grocery', base: 145 },
  { id: 102, name: 'Paracetamol 500mg (Strip)', category: 'Medicine', base: 15 },
  { id: 103, name: 'Notebook A4 200 Pages', category: 'Stationery', base: 60 },
  { id: 104, name: 'Maggi Noodles (70g)', category: 'Grocery', base: 14 },
  { id: 105, name: 'Amul Milk (1L)', category: 'Grocery', base: 66 },
  { id: 106, name: 'India Gate Basmati Rice (5kg)', category: 'Grocery', base: 550 },
  { id: 107, name: 'Dettol Antiseptic Liquid (100ml)', category: 'Medicine', base: 35 },
  { id: 108, name: 'LPG Cylinder Refill (14.2kg)', category: 'Utilities', base: 820 },
  { id: 109, name: 'Aashirvaad Atta (5kg)', category: 'Grocery', base: 220 },
  { id: 110, name: 'Classmate Pen (Pack of 5)', category: 'Stationery', base: 50 }
];

const INITIAL_LOCATIONS = ['Mullana', 'Ambala Cantt', 'Saha', 'Yamunanagar', 'Delhi', 'Noida'];
const VENDOR_MAP = {
  Medicine: ['Shri Ram Medical Hall', 'Gupta Pharma', 'Verma Medical Hall', 'Jain Pharmacy'],
  Stationery: ['Aggarwal Book Depot', 'Sharma Stationery', 'Garg Book Point', 'Singla Depot'],
  Utilities: ['Shri Ram Gas Agency', 'Gupta Gas Service', 'Verma Energy'],
  Grocery: ['Shri Ram General Store', 'Gupta Provisions', 'Reliance Fresh', 'Aggarwal Supermart', 'Verma Kirana']
};

function buildInitialRows() {
  const rows = [];
  for (const p of INITIAL_PRODUCTS) {
    const stores = VENDOR_MAP[p.category] || VENDOR_MAP.Grocery;
    for (let i = 0; i < 12; i++) {
      const loc = INITIAL_LOCATIONS[i % INITIAL_LOCATIONS.length];
      const store = stores[i % stores.length];
      const factor = 0.92 + ((i * 7) % 17) * 0.01;
      const price = (Math.round(p.base * factor * 2) / 2).toFixed(2);
      rows.push({ product_id: p.id, product_name: p.name, price, location: loc, store_name: store });
    }
  }
  return rows;
}

let sqliteDb = null;

function seedInitialSqliteData(db) {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM products').get();
  if (countRow && countRow.count > 0) return;

  const insertProduct = db.prepare('INSERT INTO products (id, name, category) VALUES (?, ?, ?)');
  const insertEntry = db.prepare(
    'INSERT INTO price_entries (product_id, product_name, price, location, store_name, image_path) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (const p of INITIAL_PRODUCTS) {
    insertProduct.run(p.id, p.name, p.category);
  }
  const entries = buildInitialRows();
  for (const r of entries) {
    insertEntry.run(r.product_id, r.product_name, r.price, r.location, r.store_name, null);
  }
  console.log(`🌱 Local SQLite DB initialized and seeded with ${INITIAL_PRODUCTS.length} products & ${entries.length} price entries.`);
}

async function ensureMysqlSchemaAndSeed(mysqlPool) {
  await mysqlPool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id INT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(255) NOT NULL
    )
  `);
  await mysqlPool.query(`
    CREATE TABLE IF NOT EXISTS price_entries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      product_name VARCHAR(255) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      location VARCHAR(255) NOT NULL,
      store_name VARCHAR(255) NOT NULL,
      image_path VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `);

  const [[{ count }]] = await mysqlPool.query('SELECT COUNT(*) as count FROM products');
  if (count > 0) return;

  for (const p of INITIAL_PRODUCTS) {
    await mysqlPool.query('INSERT IGNORE INTO products (id, name, category) VALUES (?, ?, ?)', [p.id, p.name, p.category]);
  }
  const entries = buildInitialRows();
  for (const r of entries) {
    await mysqlPool.query(
      'INSERT INTO price_entries (product_id, product_name, price, location, store_name, image_path) VALUES (?, ?, ?, ?, ?, ?)',
      [r.product_id, r.product_name, r.price, r.location, r.store_name, null]
    );
  }
  console.log(`🌱 MySQL DB initialized and seeded with ${INITIAL_PRODUCTS.length} products & ${entries.length} price entries.`);
}

function getSqliteDb() {
  if (sqliteDb) return sqliteDb;
  const dataDir = path.join(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'pricepulse.db');
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS price_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      price REAL NOT NULL,
      location TEXT NOT NULL,
      store_name TEXT NOT NULL,
      image_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);
  seedInitialSqliteData(sqliteDb);
  return sqliteDb;
}

function normalizeSqlForSqlite(sql) {
  return sql
    .replace(/INSERT\s+IGNORE\s+INTO/gi, 'INSERT OR IGNORE INTO')
    .trim();
}

function sqliteQuery(sql, params = []) {
  const db = getSqliteDb();
  const normalized = normalizeSqlForSqlite(sql);
  const stmt = db.prepare(normalized);
  const bindParams = params.map(p => (p === undefined ? null : p));
  const isSelect = /^\s*(SELECT|PRAGMA|WITH)\b/i.test(normalized);
  if (isSelect) {
    return [stmt.all(...bindParams)];
  }
  const info = stmt.run(...bindParams);
  return [{
    affectedRows: Number(info.changes || 0),
    insertId: Number(info.lastInsertRowid || 0)
  }];
}

function getMysqlSslConfig() {
  if (process.env.DB_SSL === 'false') return undefined;
  if (process.env.DB_SSL_CA) {
    return {
      ca: process.env.DB_SSL_CA.replace(/\\n/g, '\n'),
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
    };
  }
  return {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true'
  };
}

const useMysql = process.env.DB_HOST && process.env.DB_TYPE !== 'sqlite';
let pool = null;
let mode = useMysql ? 'mysql' : 'sqlite';

if (useMysql) {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: getMysqlSslConfig(),
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
}

const readyPromise = (async () => {
  if (!useMysql) {
    getSqliteDb();
    console.log('✅ Local SQLite Database ready (pricepulse-backend/data/pricepulse.db).');
    return;
  }

  try {
    const connection = await pool.getConnection();
    console.log('✅ Database Pool: MySQL connection established successfully.');
    connection.release();
    await ensureMysqlSchemaAndSeed(pool);
  } catch (err) {
    console.warn(`⚠️ MySQL unavailable (${err.code || err.message}). Falling back to local SQLite database.`);
    mode = 'sqlite';
    getSqliteDb();
  }
})();

module.exports = {
  async query(sql, params = []) {
    await readyPromise;
    if (mode === 'sqlite') {
      return sqliteQuery(sql, params);
    }
    return pool.query(sql, params);
  },
  getMode: () => mode
};
