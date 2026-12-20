
const express = require("express");
const os = require("os");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

app.get("/api/network", (req, res) => {
    const interfaces = os.networkInterfaces();
    const addresses = [];

    for (const [name, entries] of Object.entries(interfaces)) {
        for (const entry of entries || []) {
            if (entry.family === "IPv4" && !entry.internal) {
                addresses.push({
                    interface: name,
                    address: entry.address,
                    netmask: entry.netmask,
                    mac: entry.mac
                });
            }
        }
    }

    res.json({
        status: "ONLINE",
        hostname: os.hostname(),
        platform: os.platform(),
        architecture: os.arch(),
        uptime: os.uptime(),
        addresses,
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log(" PHANTOM NETWORK MONITOR");
    console.log("--------------------------------");
    console.log(` Server running: http://localhost:${PORT}`);
    console.log(" Monitoring engine: ACTIVE");
});
