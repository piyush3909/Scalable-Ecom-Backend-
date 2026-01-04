const { client } = require('../config/redis');
const AppError = require('../utils/AppError');

// read Redis database for more info on the datd structures used to implement rate limiter

exports.slidingWindowLimiter = (limit, windowInMinutes) => {
    return async (req, res, next) => {
        const userId = req.user ? req.user.id : req.ip; // Track by User ID or IP
        const key = `ratelimit:${userId}`;
        const now = Date.now();
        const windowStart = now - (windowInMinutes * 60 * 1000);

        try {
            //  Remove timestamps that are outside the current sliding window
            await client.zRemRangeByScore(key, 0, windowStart);

            //  Count how many requests are left in the window
            const requestCount = await client.zCard(key);

            if (requestCount >= limit) {
                return next(new AppError(`Too many requests. Limit is ${limit} per ${windowInMinutes} minute(s).`, 429));
            }

            //  Add the current request timestamp to the set
            await client.zAdd(key, [{ score: now, value: now.toString() }]);
            
            //  Set expiration on the key so it cleans up after the window passes
            await client.expire(key, windowInMinutes * 60);

            next();
        } catch (err) {
            console.error('Redis Rate Limiter Error:', err);
            next(); 
        }
    };
};