const express = require('express');
const cors = require('cors');

const connectDB = require('./DB');
const portfolioRoutes = require('./routes/portfolioRoutes');
const githubRoutes = require('./routes/githubRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();

app.use(cors());
app.use(express.json());

const requireDatabase = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: 'Database is temporarily unavailable. Please try again later.',
    });
  }
};

app.use('/api/portfolios', requireDatabase);
app.use('/api/ai', requireDatabase);

app.use('/api/portfolios', portfolioRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/ai', aiRoutes);

module.exports = app;