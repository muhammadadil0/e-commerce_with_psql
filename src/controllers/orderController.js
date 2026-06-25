const pool = require('../config/db')

const createOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const { items } = req.body;
    const userId = req.user.id;

    await client.query("BEGIN");

    const orderResult = await client.query(
      `INSERT INTO orders(user_id,total_amount) VALUES($1,$2) RETURNING *`,
      [userId, 0]
    );

    const orderId = orderResult.rows[0].id;
    let totalAmount = 0;

    for (const item of items) {
      const productResult = await client.query(
        `SELECT * FROM products WHERE id = $1`,
        [item.product_id]
      );

      if (productResult.rows.length === 0) {
        throw new Error("Product not found");
      }

      const product = productResult.rows[0];

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      await client.query(
        `INSERT INTO order_items(order_id,product_id,quantity,price) VALUES($1,$2,$3,$4)`,
        [orderId, item.product_id, item.quantity, product.price]
      );

      await client.query(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    await client.query(
      `UPDATE orders SET total_amount = $1 WHERE id = $2`,
      [totalAmount, orderId]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Order placed successfully",
      orderId,
      totalAmount,
    });

  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
};

const getOrders = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT o.id, o.total_amount, o.status, o.created_at, u.name AS customer_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, total_amount, status, created_at
      FROM orders
      WHERE user_id = $1
      ORDER BY id DESC
    `, [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT oi.id, p.name, oi.quantity, oi.price
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createOrder, getOrders, getMyOrders, getOrderById }
