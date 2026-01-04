const express = require('express')
const app = express()
const dotenv = require('dotenv')
const globalErrorHandler = require('./middlewares/errorMiddleware')
const AppError = require('./utils/AppError')
const connectDB = require('./config/db')
const userRouter = require('./routes/userRoutes')
const productRouter = require('./routes/productRoutes')
const rateLimit = require('express-rate-limit')
const cors = require('cors')
const {connectRedis} = require('./config/redis')
const cartRouter = require('./routes/cartRoutes')
const orderRouter = require('./routes/orderRoutes')
const adminRouter = require('./routes/adminRoutes')

const limiter = rateLimit({
    max: 1000, 
    windowMs: 60 * 60 * 1000, // 1 hour
    message: 'Too many requests from this IP, please try again in an hour!',
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, 
});

dotenv.config()

connectDB()


app.use(express.json())
app.use(cors())

app.use('/api', limiter)

app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/users', userRouter)
app.use('/api/v1/products', productRouter)
app.use('/api/v1/cart', cartRouter)
app.use('/api/v1/orders', orderRouter)

app.all('*path', (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});



app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB()
        await connectRedis()
        app.listen(PORT, ()=>{
            console.log(`Server running on port ${PORT}`);
        })
    } catch (error) {
        console.error('Failed to start server', err);
        process.exit(1)
    }
}

startServer()