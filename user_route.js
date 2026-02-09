const express = require('express');
const db = require('../db.js');
const auth = require('../middlewares/auth.js');
const roles = require('../middlewares/roles.js');

const router = express.Router();


router.get('/all', auth, roles(['admin']), (req, res) => {
    const query = 'SELECT id, username, role FROM users';
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(results);
    });
});

router.get('/profile', auth, (req, res) => {
    const query = 'SELECT id, username, role FROM users WHERE id = ?';
    db.query(query, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(results[0]);
    });
});

module.exports = router;
