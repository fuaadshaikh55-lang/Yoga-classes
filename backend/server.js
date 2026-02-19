require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const path = require('path');
const fs = require('fs');

const app = express();

app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());

// Serve uploaded files
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/zenflow';
connectDB(mongoUri);

// API Routes - must be defined BEFORE static/SPA fallback
// Support both /api/* and direct routes for compatibility
app.use('/api/auth', require('./routes/auth'));
app.use('/auth', require('./routes/auth'));

app.use('/api/student', require('./routes/student'));
app.use('/student', require('./routes/student'));

app.use('/api/instructor', require('./routes/instructor'));
app.use('/instructor', require('./routes/instructor'));

app.use('/api/admin', require('./routes/admin'));
app.use('/admin', require('./routes/admin'));

app.use('/api/payments', require('./routes/payments'));
app.use('/payments', require('./routes/payments'));

app.use('/api/videos', require('./routes/videos'));
app.use('/videos', require('./routes/videos'));

// Public routes - handle both /api/ and direct paths
app.use('/api', require('./routes/public'));
app.use('/', require('./routes/public'));

// Serve frontend static files (CSS, JS, images, etc.)
const frontendBuildPath = path.join(__dirname, '../frontend/build');
if (fs.existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath, { 
    // Don't serve index.html for static assets
    index: false
  }));
}

// SPA fallback - serve index.html for all unmatched routes (for client-side routing)
app.get('*', (req, res) => {
  const indexPath = path.join(frontendBuildPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  
  // Fallback if build doesn't exist (development mode)
  res.status(404).json({ detail: 'Not found. Please build the frontend.' });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ detail: 'Internal server error' });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

const PORT = parseInt(process.env.PORT, 10) || 5000;

function startServer(port, attemptsLeft = 5) {
	const server = app.listen(port, () => console.log(`Server listening on port ${port}`));

	server.on('error', (err) => {
		if (err && err.code === 'EADDRINUSE' && attemptsLeft > 0) {
			console.warn(`Port ${port} in use, trying ${port + 1} (${attemptsLeft - 1} attempts left)`);
			// small delay before retrying
			setTimeout(() => startServer(port + 1, attemptsLeft - 1), 200);
		} else {
			console.error('Server error:', err);
			process.exit(1);
		}
	});
}

startServer(PORT, 10);
