const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db.js');

const router = express.Router();

router.post('/register', async (req, res) => {
    const { username, password, role } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = 'INSERT INTO users (username, password, role) VALUES (?, ?, ?)';
        
        db.query(query, [username, hashedPassword, role || 'user'], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ error: 'Username already exists. Please choose a different username.' });
                }
                return res.status(500).json({ error: 'Error registering user: ' + err.message });
            }
            res.status(201).json({ message: 'User registered successfully', username: username });
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});

router.get('/login', (req, res) => {
    res.status(200).json({
        message: 'Login endpoint - use POST method',
        method: 'POST',
        endpoint: '/api/auth/login',
        body: {
            username: 'string (required)',
            password: 'string (required)'
        }
    });
});


router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        const query = 'SELECT id, username, password, role, department FROM users WHERE username = ?';
        db.query(query, [username], async (err, results) => {
            if (err) {
                console.error('Database error during login for user=', username, err);
                return res.status(500).json({ error: 'Server error' });
            }

            if (!results || results.length === 0) {
                return res.status(401).json({ error: 'Invalid username or password' });
            }

            const user = results[0];
            if (!user.password) {
                console.error('No password stored for user=', username);
                return res.status(500).json({ error: 'Server error' });
            }

            let isPasswordValid = false;
            try {
                isPasswordValid = await bcrypt.compare(password, user.password);
            } catch (bcryptErr) {
                console.error('bcrypt compare error for user=', username, bcryptErr);
                return res.status(500).json({ error: 'Server error' });
            }

            if (!isPasswordValid) {
                return res.status(401).json({ error: 'Invalid username or password' });
            }

            const payload = {
                id: user.id,
                username: user.username,
                role: user.role,
                department: user.department || null
            };

            const secret = process.env.JWT_SECRET || 'your_jwt_secret';
            const token = jwt.sign(payload, secret, { expiresIn: '1h' });

          
            res.json({ token, user: { id: user.id, username: user.username, role: user.role, department: user.department || null } });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
