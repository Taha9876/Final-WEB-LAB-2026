const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { notFound, errorHandler } = require('./middleware/error');

const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const borrowRoutes = require('./routes/borrow');
const catalogRoutes = require('./routes/catalog');
const memberRoutes = require('./routes/members');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check / root
app.get('/', (req, res) => {
  res.json({
    service: 'PageTurner Library Management System API',
    version: '1.0.0',
    status: 'ok'
  });
});

// Mount routes per spec
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/members', memberRoutes);

// 404 + error handlers (must be last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
