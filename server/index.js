const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const authRoutes = require('./routes/auth');
const companyRoutes = require('./routes/company');
const ctrRoutes = require('./routes/ctr');
const brandRoutes = require('./routes/brand');
const historyRoutes = require('./routes/history');
const insightsRoutes = require('./routes/insights');
const pdfRoutes = require('./routes/pdf');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/brandscope')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/ctr', ctrRoutes);
app.use('/api/brand', brandRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/pdf', pdfRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', module: 'BrandScope AI Backend', version: '1.0.0' });
});

app.listen(PORT, () => {
  console.log(`BrandScope AI Server running on port ${PORT}`);
});

module.exports = app;
