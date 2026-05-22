const { app, BrowserWindow } = require('electron');

require('./server');

function createWindow() {

    const win = new BrowserWindow({

        width: 1400,

        height: 900

    });

    setTimeout(() => {

        win.loadURL('http://localhost:3000');

    }, 3000);

}

app.whenReady().then(() => {

    createWindow();

});