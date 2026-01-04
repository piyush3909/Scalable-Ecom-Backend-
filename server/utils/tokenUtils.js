
const jwt = require('jsonwebtoken');

exports.signToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN // e.g., '15m'
    });
};

exports.signRefreshToken = (id) => {
    return jwt.sign({ id }, process.env.REFRESH_SECRET, {
        expiresIn: process.env.REFRESH_EXPIRES_IN // e.g., '7d'
    });
};