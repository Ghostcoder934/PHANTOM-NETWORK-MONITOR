
const express = require("express");
const os = require("os");
const { execFile } = require("child_process");
const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

// NETWORK INFORMATION
app.get("/api/network", (req, res) => {
    const addresses = [];

    for (const [name, entries] of Object.entries(os.networkInterfaces())) {
        for (const item of entries || []) {
            if (item.family === "IPv4" && !item.internal) {
                addresses.push({
                    interface: name,
                    address: item.address,
                    netmask: item.netmask,
                    mac: item.mac
                });
            }
        }
    }

    res.json({
        status: addresses.length ? "ONLINE" : "OFFLINE",
        hostname: os.hostname(),
        platform: os.platform(),
        architecture: os.arch(),
        uptime: Math.floor(os.uptime()),
        addresses,
        interfaceCount: new Set(addresses.map(item => item.interface)).size,
        timestamp: new Date().toISOString()
    });
});

// INTERNET SPEED
let oldTraffic = null;
let oldTime = null;

app.get("/api/traffic", (req, res) => {
    const command = 'Get-NetAdapterStatistics -Name "Wi-Fi" | Select-Object Name, ReceivedBytes, SentBytes | ConvertTo-Json -Compress';

    execFile("powershell.exe", ["-NoProfile", "-Command", command], (error, output) => {
        if (error) {
            return res.status(500).json({ status: "ERROR" });
        }

        try {
            const data = JSON.parse(output.trim());
            const time = Date.now();
            const received = Number(data.ReceivedBytes);
            const sent = Number(data.SentBytes);

            let download = 0;
            let upload = 0;

            if (oldTraffic) {
                const seconds = (time - oldTime) / 1000;
                download = ((received - oldTraffic.received) * 8) / seconds / 1000000;
                upload = ((sent - oldTraffic.sent) * 8) / seconds / 1000000;
            }

            oldTraffic = { received, sent }; 
            oldTime = time;

            res.json({
                status: "OK",
                traffic: [{
                    interface: data.Name,
                    downloadMbps: Number(Math.max(0, download).toFixed(3)),
                    uploadMbps: Number(Math.max(0, upload).toFixed(3))
                }],
                timestamp: new Date().toISOString()
            });

        } catch {
            res.status(500).json({ status: "ERROR" });
        }
    });
});

// CONNECTED DEVICES
app.get("/api/devices", (req, res) => {
    const command = 'Get-NetNeighbor -InterfaceAlias "Wi-Fi" -AddressFamily IPv4 | Where-Object {$_.State -in @("Reachable","Stale")} | Select-Object IPAddress, LinkLayerAddress, State | ConvertTo-Json -Compress';

    execFile("powershell.exe", ["-NoProfile", "-Command", command], (error, output) => {
        if (error) {
            return res.json({ status: "ERROR", devices: [] });
        }

        try {
            let devices = JSON.parse(output.trim() || "[]");
            if (!Array.isArray(devices)) devices = [devices];

            res.json({ status: "OK", devices });
        } catch {
            res.json({ status: "ERROR", devices: [] });
        }
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log("PHANTOM NETWORK MONITOR");
    console.log("VERSION 2.1");
    console.log(`Server running at http://localhost:${PORT}`);
});

