const db = require('../config/db');

exports.submitPrice = async (req, res) => {
  let { product_id, product_name, price, location, store_name } = req.body;
  const image_path = req.file ? `/uploads/${req.file.filename}` : null;

  const trimmedName = product_name ? String(product_name).trim() : '';
  const trimmedLocation = location ? String(location).trim() : '';
  const trimmedStore = store_name ? String(store_name).trim() : '';
  const numericPrice = parseFloat(price);

  if (!trimmedName || !trimmedLocation || !trimmedStore || Number.isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ error: 'Please provide valid product name, positive price, location, and store name.' });
  }

  product_name = trimmedName;
  product_id = product_id ? String(product_id).trim() : '';

  try {
    // If no product_id given, try to find existing product by name
    if (!product_id) {
      const [existing] = await db.query(
        'SELECT id, name FROM products WHERE LOWER(name) LIKE LOWER(?) LIMIT 1',
        [`%${product_name}%`]
      );
      if (existing.length > 0) {
        product_id = existing[0].id;
        product_name = existing[0].name;
      } else {
        // Auto-generate next ID for new product
        const [[{ next_id }]] = await db.query('SELECT COALESCE(MAX(id), 200) + 1 as next_id FROM products');
        product_id = next_id;
      }
    } else {
      const [prod] = await db.query('SELECT id, name FROM products WHERE id = ? LIMIT 1', [product_id]);
      if (prod.length > 0) {
        product_id = prod[0].id;
        product_name = prod[0].name;
      }
    }

    // 1. Auto-register product if it doesn't exist
    await db.query("INSERT IGNORE INTO products (id, name, category) VALUES (?, ?, 'New Entry')", [product_id, product_name]);

    // 2. Insert price entry
    const query = "INSERT INTO price_entries (product_id, product_name, price, location, store_name, image_path) VALUES (?, ?, ?, ?, ?, ?)";
    await db.query(query, [product_id, product_name, numericPrice.toFixed(2), trimmedLocation, trimmedStore, image_path]);

    res.status(200).json({ message: "Market Data Saved Successfully!", product_id });
  } catch (err) {
    console.error("Submission Error:", err);
    res.status(500).json({ error: "Internal Database Error" });
  }
};

exports.getAnalytics = async (req, res) => {
  const param = (req.params.id || '').trim();
  if (!param) {
    return res.json({ total_samples: 0 });
  }

  try {
    let query;
    let queryParams = [];

    if (/^\d+$/.test(param)) {
      // Search by Exact Product ID
      query = `
        SELECT pe.*, p.category, p.name as p_name 
        FROM price_entries pe
        LEFT JOIN products p ON pe.product_id = p.id
        WHERE pe.product_id = ? 
        ORDER BY CAST(pe.price AS DECIMAL(10,2)) ASC
      `;
      queryParams = [parseInt(param, 10)];
    } else {
      // Search by Product Name (Fuzzy matching)
      query = `
        SELECT pe.*, p.category, p.name as p_name 
        FROM price_entries pe
        LEFT JOIN products p ON pe.product_id = p.id
        WHERE pe.product_id = (
            SELECT id FROM products 
            WHERE LOWER(name) LIKE LOWER(?) 
            LIMIT 1
        )
        ORDER BY CAST(pe.price AS DECIMAL(10,2)) ASC
      `;
      queryParams = [`%${param}%`];
    }

    const [results] = await db.query(query, queryParams);

    if (results.length === 0) {
      return res.json({ total_samples: 0 });
    }

    const prices = results.map(row => parseFloat(row.price));
    const avgNum = prices.reduce((a, b) => a + b, 0) / prices.length;
    const average_price = avgNum.toFixed(2);
    const min_price = Math.min(...prices).toFixed(2);
    const max_price = Math.max(...prices).toFixed(2);

    const last_image = results.find(r => r.image_path && r.image_path !== 'img1')?.image_path || results[0].image_path;

    res.json({
      product_id: results[0].product_id,
      product_name: results[0].p_name || results[0].product_name || 'Unknown Product',
      category: results[0].category || 'General',
      total_samples: results.length,
      average_price,
      min_price,
      max_price,
      fair_range: {
        low: (avgNum * 0.9).toFixed(2),
        high: (avgNum * 1.1).toFixed(2)
      },
      last_image: last_image,
      raw_data: results
    });
  } catch (err) {
    console.error("Analytics Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.getSystemStats = async (req, res) => {
  const query = `
    SELECT 
      (SELECT COUNT(DISTINCT id) FROM products) as total_products,
      (SELECT COUNT(*) FROM price_entries) as total_entries,
      (SELECT COUNT(DISTINCT location) FROM price_entries) as total_locations,
      (SELECT COUNT(DISTINCT store_name) FROM price_entries) as total_vendors
  `;
  try {
    const [results] = await db.query(query);
    res.json(results[0]);
  } catch (err) {
    console.error("Stats Error Detail:", {
      message: err.message,
      code: err.code,
      errno: err.errno,
      sqlState: err.sqlState
    });
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
};

exports.getSuggestions = async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q || q.length < 2) return res.json([]);
  
  try {
    const query = `
      SELECT DISTINCT p.id, p.name, p.category 
      FROM products p
      WHERE LOWER(p.name) LIKE LOWER(?) OR CAST(p.id AS CHAR) LIKE ?
      ORDER BY p.id ASC
      LIMIT 10
    `;
    const [results] = await db.query(query, [`%${q}%`, `%${q}%`]);
    res.json(results);
  } catch (err) {
    console.error("Suggestions Error:", err);
    res.status(500).json({ error: "Server Error" });
  }
};

exports.getBootstrap = async (req, res) => {
  try {
    const [statsRows, productRows, entryRows] = await Promise.all([
      db.query(`
        SELECT 
          (SELECT COUNT(DISTINCT id) FROM products) as total_products,
          (SELECT COUNT(*) FROM price_entries) as total_entries,
          (SELECT COUNT(DISTINCT location) FROM price_entries) as total_locations,
          (SELECT COUNT(DISTINCT store_name) FROM price_entries) as total_vendors
      `),
      db.query(`
        SELECT
          p.id,
          p.name,
          p.category,
          COUNT(pe.id) AS total_samples,
          ROUND(AVG(pe.price), 2) AS average_price,
          ROUND(MIN(pe.price), 2) AS min_price,
          ROUND(MAX(pe.price), 2) AS max_price
        FROM products p
        LEFT JOIN price_entries pe ON pe.product_id = p.id
        GROUP BY p.id, p.name, p.category
        ORDER BY total_samples DESC, p.id ASC
      `),
      db.query(`
        SELECT pe.*, p.category, p.name as p_name
        FROM price_entries pe
        LEFT JOIN products p ON pe.product_id = p.id
        ORDER BY pe.product_id ASC, CAST(pe.price AS DECIMAL(10,2)) ASC
      `)
    ]);

    const entriesByProduct = {};
    for (const row of entryRows[0]) {
      if (!entriesByProduct[row.product_id]) entriesByProduct[row.product_id] = [];
      entriesByProduct[row.product_id].push(row);
    }

    const analyticsById = {};
    for (const [pid, results] of Object.entries(entriesByProduct)) {
      const prices = results.map(r => parseFloat(r.price));
      const avgNum = prices.reduce((a, b) => a + b, 0) / prices.length;
      const last_image = results.find(r => r.image_path && r.image_path !== 'img1')?.image_path || results[0].image_path;
      analyticsById[pid] = {
        product_id: results[0].product_id,
        product_name: results[0].p_name || results[0].product_name || 'Unknown Product',
        category: results[0].category || 'General',
        total_samples: results.length,
        average_price: avgNum.toFixed(2),
        min_price: Math.min(...prices).toFixed(2),
        max_price: Math.max(...prices).toFixed(2),
        fair_range: {
          low: (avgNum * 0.9).toFixed(2),
          high: (avgNum * 1.1).toFixed(2)
        },
        last_image,
        raw_data: results
      };
    }

    res.json({
      stats: statsRows[0][0],
      products: productRows[0],
      analyticsById
    });
  } catch (err) {
    console.error('Bootstrap Error:', err);
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const query = `
      SELECT
        p.id,
        p.name,
        p.category,
        COUNT(pe.id) AS total_samples,
        ROUND(AVG(pe.price), 2) AS average_price,
        ROUND(MIN(pe.price), 2) AS min_price,
        ROUND(MAX(pe.price), 2) AS max_price
      FROM products p
      LEFT JOIN price_entries pe ON pe.product_id = p.id
      GROUP BY p.id, p.name, p.category
      ORDER BY total_samples DESC, p.id ASC
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    console.error('Products List Error:', err);
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT id, name, category FROM products WHERE id = ? LIMIT 1',
      [id]
    );
    if (rows.length === 0) return res.json(null);
    res.json(rows[0]);
  } catch (err) {
    console.error('Product lookup error:', err);
    res.status(500).json({ error: 'Server Error' });
  }
};
