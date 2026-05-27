/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { User, Product, Transaction, Category } from './src/types.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = path.join(process.cwd(), 'database.json');

app.use(express.json());

// Helper functions for Database Reads/Writes
interface DBStructure {
  users: User[];
  products: Product[];
  transactions: Transaction[];
}

const getInitialDB = (): DBStructure => {
  return {
    users: [
      { id: '1', name: 'Takoyaki Admin', username: 'admin', role: 'admin', password: 'admin' },
      { id: '2', name: 'Sasha Cashier', username: 'cashier', role: 'cashier', password: 'cashier' },
      { id: '3', name: 'Guest Customer', username: 'customer', role: 'customer', password: 'guest' }
    ],
    products: [
      {
        id: 'p1',
        name: 'Classic Octopus Takoyaki (8pcs)',
        price: 120.00,
        quantity: 45,
        category: 'Takoyaki',
        expiration_date: '2026-07-15',
        image: 'https://images.unsplash.com/photo-1615887202353-bd18659ff8e7?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p2',
        name: 'Cheese & Bacon Takoyaki (8pcs)',
        price: 230.00,
        quantity: 48,
        category: 'Takoyaki',
        expiration_date: '2026-07-10',
        image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p3',
        name: 'Spicy Wasabi Blast (8pcs)',
        price: 45.00,
        quantity: 25,
        category: 'Takoyaki',
        expiration_date: '2026-10-31',
        image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p4',
        name: 'Sakura Passion Fusion',
        price: 50.00,
        quantity: 80,
        category: 'Drinks',
        expiration_date: '2026-09-30',
        image: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p5',
        name: 'Okinawa Brown Sugar Milk Tea',
        price: 100.00,
        quantity: 65,
        category: 'Drinks',
        expiration_date: '2026-09-15',
        image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p6',
        name: 'Ultimate Feast (16pcs + 2 Drinks)',
        price: 75.00,
        quantity: 55,
        category: 'Combos',
        expiration_date: '2026-07-01',
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p7',
        name: 'Extra Bonito Gourmet Flakes',
        price: 35.00,
        quantity: 110,
        category: 'Add-ons',
        expiration_date: '2026-10-31',
        image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'p8',
        name: 'Japanese Spicy Mayo Dip',
        price: 85.00,
        quantity: 52,
        category: 'Add-ons',
        expiration_date: '2026-08-30',
        image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80'
      }
    ],
    // Let's prepopulate past 4 days of sales for gorgeous dashboards!
    transactions: [
      {
        id: 't-101',
        total_amount: 410.00,
        payment: 500.00,
        change: 90.00,
        created_at: '2026-05-24T12:30:00.000Z',
        role: 'cashier',
        operator_name: 'Sasha Cashier',
        items: [
          { id: 'td-1', transaction_id: 't-101', product_id: 'p1', product_name: 'Classic Octopus Takoyaki (8pcs)', quantity: 2, price: 120.00, subtotal: 240.00 },
          { id: 'td-2', transaction_id: 't-101', product_id: 'p8', product_name: 'Japanese Spicy Mayo Dip', quantity: 2, price: 85.00, subtotal: 170.00 }
        ]
      },
      {
        id: 't-102',
        total_amount: 125.00,
        payment: 200.00,
        change: 75.00,
        created_at: '2026-05-25T15:45:00.000Z',
        role: 'cashier',
        operator_name: 'Sasha Cashier',
        items: [
          { id: 'td-3', transaction_id: 't-102', product_id: 'p6', product_name: 'Ultimate Feast (16pcs + 2 Drinks)', quantity: 1, price: 75.00, subtotal: 75.00 },
          { id: 'td-4', transaction_id: 't-102', product_id: 'p4', product_name: 'Sakura Passion Fusion', quantity: 1, price: 50.00, subtotal: 50.00 }
        ]
      },
      {
        id: 't-103',
        total_amount: 330.00,
        payment: 500.00,
        change: 170.00,
        created_at: '2026-05-26T18:10:00.000Z',
        role: 'customer',
        operator_name: 'Online Guest',
        items: [
          { id: 'td-5', transaction_id: 't-103', product_id: 'p2', product_name: 'Cheese & Bacon Takoyaki (8pcs)', quantity: 1, price: 230.00, subtotal: 230.00 },
          { id: 'td-6', transaction_id: 't-103', product_id: 'p5', product_name: 'Okinawa Brown Sugar Milk Tea', quantity: 1, price: 100.00, subtotal: 100.00 }
        ]
      },
      {
        id: 't-104',
        total_amount: 580.00,
        payment: 1000.00,
        change: 420.00,
        created_at: '2026-05-27T10:15:00.000Z', // Today
        role: 'cashier',
        operator_name: 'Sasha Cashier',
        items: [
          { id: 'td-7', transaction_id: 't-104', product_id: 'p1', product_name: 'Classic Octopus Takoyaki (8pcs)', quantity: 3, price: 120.00, subtotal: 360.00 },
          { id: 'td-8', transaction_id: 't-104', product_id: 'p5', product_name: 'Okinawa Brown Sugar Milk Tea', quantity: 1, price: 100.00, subtotal: 100.00 },
          { id: 'td-9', transaction_id: 't-104', product_id: 'p7', product_name: 'Extra Bonito Gourmet Flakes', quantity: 1, price: 35.00, subtotal: 35.00 },
          { id: 'td-10', transaction_id: 't-104', product_id: 'p8', product_name: 'Japanese Spicy Mayo Dip', quantity: 1, price: 85.00, subtotal: 85.00 }
        ]
      }
    ]
  };
};

function readDB(): DBStructure {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialDB();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data) as DBStructure;
  } catch (error) {
    console.error('Error reading database:', error);
    return getInitialDB();
  }
}

function writeDB(data: DBStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database:', error);
  }
}

// REST API Endpoints

// 1. Auth Endpoint
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  
  const user = db.users.find(u => u.username === username && u.password === password);
  if (user) {
    // Return user without password
    const { password: _, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  }
  
  return res.status(401).json({ success: false, message: 'Invalid username or password' });
});

// 2. Products CRUD Endpoints
app.get('/api/products', (req, res) => {
  const db = readDB();
  res.json(db.products);
});

app.post('/api/products', (req, res) => {
  const { name, price, quantity, category, expiration_date, image } = req.body;
  const db = readDB();

  if (!name || price === undefined || quantity === undefined || !category || !expiration_date) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const newProduct: Product = {
    id: 'p-' + Math.random().toString(36).substr(2, 9),
    name,
    price: Number(price),
    quantity: Number(quantity),
    category,
    expiration_date,
    image: image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'
  };

  db.products.push(newProduct);
  writeDB(db);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, quantity, category, expiration_date, image } = req.body;
  const db = readDB();

  const productIndex = db.products.findIndex(p => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const updatedProduct = {
    ...db.products[productIndex],
    name: name !== undefined ? name : db.products[productIndex].name,
    price: price !== undefined ? Number(price) : db.products[productIndex].price,
    quantity: quantity !== undefined ? Number(quantity) : db.products[productIndex].quantity,
    category: category !== undefined ? category : db.products[productIndex].category,
    expiration_date: expiration_date !== undefined ? expiration_date : db.products[productIndex].expiration_date,
    image: image !== undefined ? image : db.products[productIndex].image,
  };

  db.products[productIndex] = updatedProduct;
  writeDB(db);
  res.json(updatedProduct);
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const exists = db.products.some(p => p.id === id);
  if (!exists) {
    return res.status(404).json({ message: 'Product not found' });
  }

  db.products = db.products.filter(p => p.id !== id);
  writeDB(db);
  res.json({ success: true, message: 'Product deleted' });
});

// 3. Transactions & Checkout Endpoint
app.get('/api/transactions', (req, res) => {
  const db = readDB();
  res.json(db.transactions);
});

app.post('/api/transactions', (req, res) => {
  const { items, payment, operator_name, role } = req.body;
  const db = readDB();

  if (!items || !items.length || payment === undefined) {
    return res.status(400).json({ message: 'Invalid transaction inputs' });
  }

  // Calculate total, modify stock, build items list
  let calculatedTotal = 0;
  const detailsList: any[] = [];
  const transId = 't-' + Math.random().toString(36).substr(2, 9);

  // Validate stock levels & compute
  for (const cartItem of items) {
    const product = db.products.find(p => p.id === cartItem.id);
    if (!product) {
      return res.status(404).json({ message: `Product ${cartItem.name} not found` });
    }
    
    // Check if enough stock
    if (product.quantity < cartItem.quantity) {
      return res.status(400).json({ message: `Insufficient stock for ${product.name}. Available: ${product.quantity}` });
    }

    const subtotal = Number(product.price) * Number(cartItem.quantity);
    calculatedTotal += subtotal;

    // Deduct quantity
    product.quantity -= cartItem.quantity;

    detailsList.push({
      id: 'td-' + Math.random().toString(36).substr(2, 9),
      transaction_id: transId,
      product_id: product.id,
      product_name: product.name,
      quantity: cartItem.quantity,
      price: product.price,
      subtotal
    });
  }

  const roundedTotal = Number(calculatedTotal.toFixed(2));
  const change = Number(payment) - roundedTotal;

  if (change < 0) {
    return res.status(400).json({ message: 'Insufficient payment amount provided' });
  }

  const newTransaction: Transaction = {
    id: transId,
    total_amount: roundedTotal,
    payment: Number(payment),
    change: Number(change.toFixed(2)),
    created_at: new Date().toISOString(),
    role: role || 'cashier',
    operator_name: operator_name || 'System Operator',
    items: detailsList
  };

  db.transactions.unshift(newTransaction); // Add to beginning of history
  writeDB(db);

  res.status(201).json(newTransaction);
});

// 4. Admin Managing Users Endpoint
app.get('/api/users', (req, res) => {
  const db = readDB();
  // Don't send passwords
  const safeUsers = db.users.map(({ password: _, ...safe }) => safe);
  res.json(safeUsers);
});

app.post('/api/users', (req, res) => {
  const { name, username, password, role } = req.body;
  const db = readDB();

  if (!name || !username || !password || !role) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  if (db.users.some(u => u.username === username)) {
    return res.status(400).json({ message: 'Username already exists' });
  }

  const newUser: User = {
    id: 'u-' + Math.random().toString(36).substr(2, 9),
    name,
    username,
    role,
    password
  };

  db.users.push(newUser);
  writeDB(db);

  const { password: _, ...safeUser } = newUser;
  res.status(201).json(safeUser);
});

app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, username, password, role } = req.body;
  const db = readDB();

  const index = db.users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (username && username !== db.users[index].username && db.users.some(u => u.username === username)) {
    return res.status(400).json({ message: 'Username already taken' });
  }

  db.users[index] = {
    ...db.users[index],
    name: name !== undefined ? name : db.users[index].name,
    username: username !== undefined ? username : db.users[index].username,
    role: role !== undefined ? role : db.users[index].role,
    password: password ? password : db.users[index].password
  };

  writeDB(db);
  const { password: _, ...safeUser } = db.users[index];
  res.json(safeUser);
});

app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const index = db.users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  // Prevent deleting the main admin
  if (db.users[index].username === 'admin') {
    return res.status(400).json({ message: 'Cannot delete primary system administrator' });
  }

  db.users = db.users.filter(u => u.id !== id);
  writeDB(db);
  res.json({ success: true, message: 'User deleted' });
});

// 5. Consolidated Reports & Dashboard Metrics
app.get('/api/dashboard/stats', (req, res) => {
  const db = readDB();
  const transactions = db.transactions;
  const products = db.products;

  // Total sales revenue
  const totalSales = transactions.reduce((acc, curr) => acc + curr.total_amount, 0);

  // Today's date string representation
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTransactions = transactions.filter(t => t.created_at.startsWith(todayStr));
  const todaySales = todayTransactions.reduce((acc, curr) => acc + curr.total_amount, 0);

  // Sales trend by date
  const salesByDate: Record<string, number> = {};
  const ordersCountByDate: Record<string, number> = {};

  transactions.forEach(t => {
    const dStr = t.created_at.split('T')[0];
    salesByDate[dStr] = (salesByDate[dStr] || 0) + t.total_amount;
    ordersCountByDate[dStr] = (ordersCountByDate[dStr] || 0) + 1;
  });

  const dailyTrend = Object.keys(salesByDate).map(date => ({
    date,
    sales: Number(salesByDate[date].toFixed(2)),
    orders: ordersCountByDate[date]
  })).sort((a, b) => a.date.localeCompare(b.date));

  // Best sellers computation
  const itemSalesCounts: Record<string, { name: string, quantity: number, revenue: number }> = {};
  transactions.forEach(t => {
    t.items.forEach(item => {
      if (!itemSalesCounts[item.product_id]) {
        itemSalesCounts[item.product_id] = { name: item.product_name, quantity: 0, revenue: 0 };
      }
      itemSalesCounts[item.product_id].quantity += item.quantity;
      itemSalesCounts[item.product_id].revenue += item.subtotal;
    });
  });

  const bestSellers = Object.keys(itemSalesCounts).map(pid => ({
    product_id: pid,
    name: itemSalesCounts[pid].name,
    quantity: itemSalesCounts[pid].quantity,
    revenue: Number(itemSalesCounts[pid].revenue.toFixed(2))
  })).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  // Low Stock Items Alerts (less than 15 in stock)
  const lowStockProducts = products.filter(p => p.quantity <= 15);

  // Expiration monitoring (expiring soon or expired)
  const expiringProducts = products.filter(p => {
    if (!p.expiration_date || p.expiration_date === 'N/A') return false;
    const expTime = new Date(p.expiration_date).getTime();
    const currTime = new Date().getTime();
    const diffDays = (expTime - currTime) / (1000 * 60 * 60 * 24);
    return diffDays < 15; // Expiring in less than 15 days, or already expired
  });

  res.json({
    totalSales: Number(totalSales.toFixed(2)),
    todaySales: Number(todaySales.toFixed(2)),
    totalOrders: transactions.length,
    todayOrders: todayTransactions.length,
    dailyTrend,
    bestSellers,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    expiringCount: expiringProducts.length,
    expiringProducts,
    categoryDistribution: Object.values(products.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.quantity;
      return acc;
    }, {} as Record<Category, number>)).map((val, idx) => ({
      category: Object.keys(products.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + p.quantity;
        return acc;
      }, {} as Record<Category, number>))[idx],
      stock: val
    }))
  });
});

// Configure Vite middleware for development or fallback static files for production
async function startServer() {
  // If we are in dev mode, mount Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve the built files from dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Takoyaki Mini House System running on http://localhost:${PORT}`);
  });
}

startServer();
