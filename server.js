
const express = require("express");
const os = require("os");
const { execFile } = require("child_process");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

// NETWORK INFORMATION
app.get("/api/network", (req, res) => {
    res.json({
        status: "ONLINE",
        platform: "Cloud Server",
        interfaceCount: 0,
        addresses: [],
        timestamp: new Date().toISOString()
    });
});



// INTERNET SPEED
app.get("/api/traffic", (req, res) => {
    res.json({
        status: "UNAVAILABLE",
        traffic: [],
        timestamp: new Date().toISOString()
    });
});
// CONNECTED DEVICES
app.get("/api/devices", (req, res) => {
    res.json({
        status: "UNAVAILABLE",
        devices: []
    });
});
// SPEED TEST UPLOAD
app.post("/api/speed-upload",
    express.raw({
        type: "application/octet-stream",
        limit: "2mb"
    }),
    (req, res) => {
        res.json({ received: req.body.length });
    }
);
// START SERVER
app.listen(PORT, () => {
    console.log("PHANTOM NETWORK MONITOR");
    console.log("VERSION 2.1");
    console.log(`Server running at http://localhost:${PORT}`);
});

