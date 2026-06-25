const pool = require('../config/db')

const createCategory = async (req,res)=>{

    try{
        const {name} = req.body;
        const result = await pool.query('insert into categories(name) values ($1) returning *',[name]);
        res.status(201).json({
            message:'Category Created Successfully',
            category:result.rows[0]
        })
    }catch(error){
        return res.status(500).json({
            error:error.message
        })
    }
}

async function getCategories(req,res){

    try{
        const result = await pool.query("select * from categories order by id");
        res.status(200).json({
            category:result.rows
        })
    }catch(error){
        res.status(500).json({
            error:error.message
        })
    }
}

async function getCategoryById(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("select * from categories where id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const result = await pool.query("update categories set name=$1 where id=$2 returning *", [name, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json({ message: "Category updated successfully", category: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("delete from categories where id=$1 returning *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {createCategory,getCategories,getCategoryById,updateCategory,deleteCategory}