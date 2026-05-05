const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());


app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/recurring', require('./routes/recurringRoutes'));
app.use('/api/budget', require('./routes/budgetRoutes'));
app.use('/api/report', require('./routes/reportRoutes'));

module.exports = app;