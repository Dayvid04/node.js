const jwt = require('jsonwebtoken');

module.exports = (req,res,next) => {
    const header = req.headers.authorization;
    if(!header) {
        return res.status(401).json({ error: 'No token provided' });
    }
    const token = header.split(' ')[1];
    jwt.verify(token, 'your_jwt_secret', (err, decoded) => {
     if(err) {
        return res.status(401).json({ error: 'Invalid token' });
     }

     req.user = decoded;
     next();
    });
};