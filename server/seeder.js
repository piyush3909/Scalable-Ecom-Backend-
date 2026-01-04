const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/productModel');
const products = require('./data/products.json');

dotenv.config();


mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log('DB Connected for seeding...'));

const importData = async () => {
    try {
        await Product.deleteMany();

        const adminID = process.env.ADMIN_ID; 

        const sampleProducts = products.map(product => {
            return { ...product, seller: adminID };
        });

        await Product.insertMany(sampleProducts);

        console.log('--- Data Successfully Seeded! ---');
        process.exit();
    } catch (error) {
        console.error('Error during seeding:', error.message);
        process.exit(1);
    }
};

importData();