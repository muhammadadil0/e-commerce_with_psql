const pool = require("../config/db");

async function createProduct(req, res) {
  try {
    const { name, description, price, stock, category_id } = req.body;

    const result = await pool.query(
      "insert into products (name,description,price,stock,category_id) values ($1,$2,$3,$4,$5) returning *",
      [name, description, price, stock, category_id],
    );

    res.status(201).json({
      message: "Product Created Successfully",
      product: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getProduct(req, res) {
  try {
    const result = await pool.query(
      "select p.id,p.name,p.description,p.price,p.stock,c.name as category_name from product p left join categories c on p.category_id = c.id order by p.id",
    );
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "select p.id,p.name,p.description,p.price,p.stock,c.name as category_name from products p left join categories c on p.category_id = c.id where p.id = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category_id } = req.body;
    const result = await pool.query(
      "update products set name=$1, description=$2, price=$3, stock=$4, category_id=$5 where id=$6 returning *",
      [name, description, price, stock, category_id, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product updated successfully", product: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("delete from products where id=$1 returning *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {createProduct,getProduct,getProductById,updateProduct,deleteProduct}