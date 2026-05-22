const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const si = require('systeminformation');
const db = require('./database');
console.log(db);

const app = express();

const server = http.createServer(app);

const io = new Server(server);

const path = require('path');

app.use(

    express.static(

        path.join(__dirname, 'public')

    )

);
app.get('/', (req, res) => {

    res.sendFile(

        path.join(__dirname, 'public', 'index.html')

    );

});

io.on('connection', (socket) => {

    console.log('Client Connected');

});

async function sendStats() {

    try {

        const temp = await si.cpuTemperature();

        const graphics = await si.graphics();

        const cpu = await si.currentLoad();

        const mem = await si.mem();

        const disk = await si.fsSize();

        const net = await si.networkStats();

        const data = {

            time: new Date().toLocaleTimeString(),

            cpu: cpu.currentLoad.toFixed(2),

            memory: ((mem.used / mem.total) * 100).toFixed(2),

            disk: disk[0].use.toFixed(2),

            netIn: (net[0].rx_sec / 1024 / 1024).toFixed(2),

            netOut: (net[0].tx_sec / 1024 / 1024).toFixed(2),

            cpuTemp: temp.main || 0,

            gpuTemp:
                graphics.controllers[0]?.temperatureGpu || 0

        };

        if (db && typeof db.run === 'function') {

            db.run(

                `INSERT INTO system_stats
        (
            time,
            cpu,
            memory,
            disk,
            netIn,
            netOut,
            cpuTemp,
            gpuTemp
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,

                [
                    data.time,
                    data.cpu,
                    data.memory,
                    data.disk,
                    data.netIn,
                    data.netOut,
                    data.cpuTemp,
                    data.gpuTemp
                ],

                (err) => {

                    if (err) {

                        console.log('DB Insert Error:', err);

                    }

                }
            );

        } else {

            console.log('Database object invalid');

        }
        io.emit('stats', data);

    } catch (err) {

        console.log(err);

    }
}

setInterval(sendStats, 2000);

server.listen(3000, () => {

    console.log('Server running at http://localhost:3000');

});