const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./calculator.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.run(`CREATE TABLE IF NOT EXISTS calculations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        expression TEXT NOT NULL,
        result REAL NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error creating table:', err.message);
        } else {
            console.log('Database table initialized');
        }
    });
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Save calculation to database
app.post('/api/calculations', (req, res) => {
    const { expression, result } = req.body;
    
    if (!expression || result === undefined) {
        return res.status(400).json({ error: 'Expression and result are required' });
    }

    db.run(
        'INSERT INTO calculations (expression, result) VALUES (?, ?)',
        [expression, result],
        function(err) {
            if (err) {
                console.error('Error saving calculation:', err.message);
                return res.status(500).json({ error: 'Failed to save calculation' });
            }
            
            res.json({
                id: this.lastID,
                expression,
                result,
                message: 'Calculation saved successfully'
            });
        }
    );
});

// Get calculation history
app.get('/api/calculations', (req, res) => {
    const limit = req.query.limit || 50;
    
    db.all(
        'SELECT * FROM calculations ORDER BY timestamp DESC LIMIT ?',
        [limit],
        (err, rows) => {
            if (err) {
                console.error('Error fetching calculations:', err.message);
                return res.status(500).json({ error: 'Failed to fetch calculations' });
            }
            
            res.json(rows);
        }
    );
});

// Delete calculation history
app.delete('/api/calculations', (req, res) => {
    db.run('DELETE FROM calculations', (err) => {
        if (err) {
            console.error('Error clearing history:', err.message);
            return res.status(500).json({ error: 'Failed to clear history' });
        }
        
        res.json({ message: 'History cleared successfully' });
    });
});

// Get calculation statistics
app.get('/api/statistics', (req, res) => {
    db.all(`
        SELECT 
            COUNT(*) as total_calculations,
            AVG(result) as average_result,
            MAX(result) as max_result,
            MIN(result) as min_result,
            DATE(timestamp) as calculation_date,
            COUNT(*) as daily_count
        FROM calculations 
        GROUP BY DATE(timestamp)
        ORDER BY calculation_date DESC
        LIMIT 7
    `, (err, rows) => {
        if (err) {
            console.error('Error fetching statistics:', err.message);
            return res.status(500).json({ error: 'Failed to fetch statistics' });
        }
        
        res.json(rows);
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});