const pool = require('../config/db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

async function createUser(req, res) {
    try {
        const { name, email, password, role } = req.body;

        const existing = await pool.query("select * from users where email = $1", [email]);
        if (existing.rows.length > 0) {
            return res.status(409).json({ message: 'Email already exists' });
        }

        const hashPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            "insert into users(name,email,password,role) values ($1,$2,$3,$4) returning id, name, email, role",
            [name, email, hashPassword, role]
        );
        const user = result.rows[0];
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.status(201).json({
            message: 'User created successfully',
            token,
            user
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        const result = await pool.query("select * from users where email = $1", [email]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const { password: hashed, ...user } = result.rows[0];
        const isMatch = await bcrypt.compare(password, hashed);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid Password' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.status(200).json({
            message: 'User Login Successfully',
            token,
            user
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
}

async function getProfile(req, res) {
    try {
        const result = await pool.query("select id, name, email, role from users where id = $1", [req.user.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ user: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
}

module.exports = { createUser, login, getProfile }