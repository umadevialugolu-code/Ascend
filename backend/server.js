const express    = require('express');
const cors       = require('cors');
const dotenv     = require('dotenv');
const connectDB  = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes      = require('./routes/authRoutes');
const noteRoutes      = require('./routes/noteRoutes');
const quizRoutes      = require('./routes/quizRoutes');
const flashcardRoutes = require('./routes/flashcardRoutes');
const taskRoutes      = require('./routes/taskRoutes');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',       authRoutes);
app.use('/api/notes',      noteRoutes);
app.use('/api/quiz',       quizRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/tasks',      taskRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Ascend API is running!',
    version: '2.0.0',
    endpoints: {
      auth:       '/api/auth',
      notes:      '/api/notes',
      quiz:       '/api/quiz',
      flashcards: '/api/flashcards',
      tasks:      '/api/tasks',
    }
  });
});

app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Ascend API running on http://localhost:${PORT}`);
});
