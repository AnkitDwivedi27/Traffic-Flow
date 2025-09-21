const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;


app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory


const db = new sqlite3.Database('traffic_data.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
       
        db.run(`CREATE TABLE IF NOT EXISTS traffic_delays (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vehicle_id INTEGER,
            delay_time REAL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS e_challans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vehicle_id INTEGER,
            total_delays INTEGER,
            total_delay_time REAL,
            issue_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'PENDING'
        )`);
    }
});


app.post('/api/delays', (req, res) => {
    const { vehicleId, delayTime } = req.body;
    
    db.run(
        'INSERT INTO traffic_delays (vehicle_id, delay_time) VALUES (?, ?)',
        [vehicleId, delayTime],
        function(err) {
            if (err) {
                console.error('Error inserting delay:', err);
                res.status(500).json({ error: 'Failed to store delay data' });
            } else {
              
                checkAndIssueChallan(vehicleId);
                res.json({ 
                    success: true, 
                    id: this.lastID 
                });
            }
        }
    );
});

function checkAndIssueChallan(vehicleId) {
  
    db.get(
        `SELECT COUNT(*) as total_delays, SUM(delay_time) as total_delay_time 
         FROM traffic_delays 
         WHERE vehicle_id = ?`,
        [vehicleId],
        (err, result) => {
            if (err) {
                console.error('Error checking delays:', err);
                return;
            }

          
            if (result.total_delays >= 2 || result.total_delay_time > 3) {
             
                db.get(
                    'SELECT id FROM e_challans WHERE vehicle_id = ? AND status = "PENDING"',
                    [vehicleId],
                    (err, challan) => {
                        if (err) {
                            console.error('Error checking existing challan:', err);
                            return;
                        }

                       
                        if (!challan) {
                            db.run(
                                'INSERT INTO e_challans (vehicle_id, total_delays, total_delay_time) VALUES (?, ?, ?)',
                                [vehicleId, result.total_delays, result.total_delay_time],
                                (err) => {
                                    if (err) {
                                        console.error('Error issuing challan:', err);
                                    } else {
                                        console.log(`E-challan issued for vehicle ${vehicleId}`);
                                    }
                                }
                            );
                        }
                    }
                );
            }
        }
    );
}

app.get('/api/delays', (req, res) => {
    db.all('SELECT * FROM traffic_delays ORDER BY timestamp DESC', [], (err, rows) => {
        if (err) {
            console.error('Error fetching delays:', err);
            res.status(500).json({ error: 'Failed to fetch delay data' });
        } else {
            res.json(rows);
        }
    });
});

app.get('/api/challans', (req, res) => {
    db.all('SELECT * FROM e_challans ORDER BY issue_date DESC', [], (err, rows) => {
        if (err) {
            console.error('Error fetching challans:', err);
            res.status(500).json({ error: 'Failed to fetch challan data' });
        } else {
            res.json(rows);
        }
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
}); 