// server.js
const express = require('express');      
const cors = require('cors');
const connectDB = require('./config/db');
const userRoute = require('./routes/userRoute');
const collectionRoutes = require('./routes/collectionRoutes');
const cardRoutes = require('./routes/cardRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const debuglogger = require('./utils/logger');
const webhookRoutes = require('./routes/webhookRoutes');
const dotenv = require('dotenv');
const { me } = require('./controllers/authController');
dotenv.config();
connectDB(); const app = express();
const PORT = process.env.PORT || 4000; 

app.use(cors({methods: ['DELETE', 'POST', 'PUT', 'GET'], origin: '*'}));
app.use(express.json());
app.use(express.static('public'))
app.use(debuglogger.logRequest);
app.use('/uploads', express.static('public/uploads'));
app.use('/api/users', userRoute);
app.use('/api/collections', collectionRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tx', transactionRoutes);
app.use('/api/webhook', webhookRoutes);

const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
        console.error(`The port number ${PORT} you are trying to use for your application is currently in use by another process.`);
        process.exit(1);
    }
    console.error('Server error', err);
    process.exit(1);
});