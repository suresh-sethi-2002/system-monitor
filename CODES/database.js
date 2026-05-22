const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./monitor.db', (err) => {

    if(err){

        console.log(err);

    } else {

        console.log('SQLite Connected');

    }

});

db.serialize(() => {

    db.run(`

        CREATE TABLE IF NOT EXISTS system_stats (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            time TEXT,

            cpu REAL,

            memory REAL,

            disk REAL,

            netIn REAL,

            netOut REAL,

            cpuTemp REAL,

            gpuTemp REAL

        )

    `);

});

module.exports = db;