const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('traffic_data.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
        return;
    }
    console.log('Successfully connected to database');
});

console.log('Fetching traffic data...\n');


function displayTrafficDelays() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM traffic_delays ORDER BY timestamp DESC', [], (err, rows) => {
            if (err) {
                console.error('Error reading delays:', err);
                reject(err);
                return;
            }
            
            console.log('\n=== Traffic Delays ===');
            console.log('Total records:', rows.length);
            
            if (rows.length === 0) {
                console.log('\nNo delay records found.');
            } else {
                console.log('\nRecent traffic delays:');
                console.log('----------------------');
                
                rows.forEach(row => {
                    console.log(`\nVehicle ID: ${row.vehicle_id}`);
                    console.log(`Delay Time: ${row.delay_time.toFixed(2)} seconds`);
                    console.log(`Timestamp: ${row.timestamp}`);
                    console.log('----------------------');
                });
            }
            resolve();
        });
    });
}


function displayEChallans() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM e_challans ORDER BY issue_date DESC', [], (err, rows) => {
            if (err) {
                console.error('Error reading challans:', err);
                reject(err);
                return;
            }
            
            console.log('\n=== E-Challans ===');
            console.log('Total challans:', rows.length);
            
            if (rows.length === 0) {
                console.log('\nNo e-challans issued.');
            } else {
                console.log('\nIssued e-challans:');
                console.log('----------------------');
                
                rows.forEach(row => {
                    console.log(`\nVehicle ID: ${row.vehicle_id}`);
                    console.log(`Total Delays: ${row.total_delays}`);
                    console.log(`Total Delay Time: ${row.total_delay_time.toFixed(2)} seconds`);
                    console.log(`Issue Date: ${row.issue_date}`);
                    console.log(`Status: ${row.status}`);
                    console.log('----------------------');
                });
            }
            resolve();
        });
    });
}


async function displayAllData() {
    try {
        await displayTrafficDelays();
        await displayEChallans();
    } catch (error) {
        console.error('Error displaying data:', error);
    } finally {
        db.close();
    }
}

displayAllData(); 