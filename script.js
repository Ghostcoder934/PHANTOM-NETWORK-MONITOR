
// PHANTOM NETWORK MONITOR
// VERSION 2.1

const NETWORK_REFRESH_TIME = 5000;
const TRAFFIC_REFRESH_TIME = 2000;


// Find an element on the page
function getElement(id) {
    return document.getElementById(id);
}


// Change text on the page
function updateText(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value;
    }
}


// DIGITAL CLOCK
function updateClock() {
    updateText("clock", new Date().toLocaleTimeString());
}


// ACTIVITY LOG
function addActivity(title, description) {
    const lists = [
        getElement("activity"),
        getElement("activity-copy")
    ];

    lists.forEach(list => {
        if (!list) return;

        const item = document.createElement("div");
        item.className = "activity-item";

        const heading = document.createElement("strong");
        heading.textContent = title;

        const message = document.createElement("p");
        message.textContent = description;

        item.append(heading, message);
        list.prepend(item);

        // Keep the latest 30 activities
        while (list.children.length > 30) {
            list.lastElementChild.remove();
        }
    });
}


// SYSTEM INFORMATION
function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds % 86400 / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);

    return `${days}d ${hours}h ${minutes}m`;
}


function getBrowserName() {
    const browser = navigator.userAgent;

    if (browser.includes("Edg")) return "Microsoft Edge";
    if (browser.includes("Firefox")) return "Firefox";
    if (browser.includes("Chrome")) return "Google Chrome";

    return "Unknown browser";
}


// NETWORK MONITOR
let previousStatus = "";

async function getNetworkData() {
    try {
        const response = await fetch("/api/network");
        const data = await response.json();

        if (!response.ok) throw new Error("Network error");

        updateText("connection", data.status);
        updateText("network-status", data.status);
        updateText("security-status", data.status);

        updateText("hostname", "Cloud Server");
updateText("platform", data.platform);
updateText("browser", getBrowserName());
updateText("uptime", "Unavailable");
        updateText("interface-count", data.interfaceCount);

        const address = data.addresses?.[0]?.address || "Unavailable";

        updateText("ip", address);
        updateText("network-ip", address);

        showNetworkInterfaces(data.addresses || []);

        if (previousStatus !== data.status) {
            addActivity("Network Status", `Connection status: ${data.status}`);
            previousStatus = data.status;
        }

    } catch (error) {
        console.log("Network error:", error);

        updateText("connection", "OFFLINE");
        updateText("network-status", "OFFLINE");
        updateText("security-status", "OFFLINE");
    }
}



// SHOW NETWORK INTERFACES
function showNetworkInterfaces(addresses) {
    const list = getElement("network-list");

    if (!list) return;

    list.replaceChildren();

    if (addresses.length === 0) {
        list.textContent = "No network interfaces found.";
        return;
    }

    addresses.forEach(network => {
        const card = document.createElement("div");
        card.className = "network-card";

        card.innerHTML = `
            <h3>${network.interface}</h3>
            <p>IP Address: ${network.address}</p>
            <p>Netmask: ${network.netmask}</p>
        `;

        list.appendChild(card);
    });
}



// TRAFFIC MONITOR
async function getTrafficData() {
    try {
        const response = await fetch("/api/traffic");
        const data = await response.json();

        if (!response.ok) throw new Error("Traffic error");

        if (data.status === "UNAVAILABLE") {
    updateText("download-speed", "Unavailable");
    updateText("upload-speed", "Unavailable");
    return;
}

        updateText("download-speed", "Unavailable");
        updateText("upload-speed", "Unavailable");

    } catch (error) {
        console.log("Traffic error:", error);

        updateText("download-speed", "Unavailable");
        updateText("upload-speed", "Unavailable");
    }
}


// SIDEBAR NAVIGATION
function setupNavigation() {
    const buttons = document.querySelectorAll(".nav-item");
    const pages = document.querySelectorAll(".page-section");

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            const name = button.dataset.page;
            const page = getElement(name + "-page");

            if (!page) return;

            buttons.forEach(item => item.classList.remove("active"));
            pages.forEach(item => item.classList.remove("active"));

            button.classList.add("active");
            page.classList.add("active");
        });
    });
}


// CONNECTED DEVICES
async function getDevices() {
    try {
        const response = await fetch("/api/devices");
        const data = await response.json();

        if (!response.ok) throw new Error("Device error");

        const list = getElement("device-list");

        if (!list) return;

        list.replaceChildren();

        if (!data.devices || data.devices.length === 0) {
            list.textContent = "Device discovery is unavailable on the public server.";
            return;
        }

        data.devices.forEach(device => {
            const card = document.createElement("div");
            card.className = "info-item";

            const title = document.createElement("span");
            title.textContent = "DISCOVERED DEVICE";

            const ip = document.createElement("strong");
            ip.textContent = "IP: " + device.IPAddress;

            const mac = document.createElement("p");
            mac.textContent = "MAC: " + device.LinkLayerAddress;

            const state = document.createElement("p");
            const states = {
    4: "Stale",
    5: "Delay"
};

state.textContent = "State: " + (states[device.State] || "Unknown");

            card.append(title, ip, mac, state);
            list.appendChild(card);
        });

    } catch (error) {
        const list = getElement("device-list");

        if (list) list.textContent = "Could not load devices.";
    }
}


// START PHANTOM
function startPhantom() {
    updateClock();
    setupNavigation();

    getNetworkData();
    getTrafficData();
    getDevices();

    setInterval(updateClock, 1000);
    setInterval(getNetworkData, NETWORK_REFRESH_TIME);
    setInterval(getTrafficData, TRAFFIC_REFRESH_TIME);
    setInterval(getDevices, 10000);

    console.log("PHANTOM NETWORK MONITOR is running.");
}


// START WHEN THE PAGE LOADS
document.addEventListener("DOMContentLoaded", startPhantom);
// RUN SPEED TEST
async function runSpeedTest() {
    const status = document.getElementById("speed-status");

    status.textContent = "Testing connection...";

    try {
        // DOWNLOAD TEST
        let start = Date.now();

        const response = await fetch("/speed-test-file.bin?t=" + start, {
            cache: "no-store"
        });

        if (!response.ok) throw new Error("Download failed");

        const file = await response.arrayBuffer();
        let seconds = (Date.now() - start) / 1000;

        const download = (file.byteLength * 8) / seconds / 1000000;

        // UPLOAD TEST
        const data = new Uint8Array(512 * 1024);

        for (let i = 0; i < data.length; i += 65536) {
            crypto.getRandomValues(data.subarray(i, i + 65536));
        }

        start = Date.now();

        const uploadResponse = await fetch("/api/speed-upload", {
            method: "POST",
            headers: {
                "Content-Type": "application/octet-stream"
            },
            body: data
        });

        if (!uploadResponse.ok) {
    throw new Error("Upload failed: " + uploadResponse.status);
}

        await uploadResponse.json();

        seconds = (Date.now() - start) / 1000;

        const upload = (data.length * 8) / seconds / 1000000;

        updateText("download-speed", download.toFixed(2) + " Mbps");
        updateText("upload-speed", upload.toFixed(2) + " Mbps");

        status.textContent = "Speed test complete.";

    } catch (error) {
        console.log("Speed test error:", error);
        status.textContent = "Speed test failed.";
    }
}
