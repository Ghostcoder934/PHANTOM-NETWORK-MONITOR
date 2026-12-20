
// ========================================
// PHANTOM NETWORK MONITOR
// GHOSTCODER | VERSION 1.0
// ========================================

// DIGITAL CLOCK
function updateClock() {
    const clock = document.getElementById("clock");

    if (clock) {
        clock.textContent = new Date().toLocaleTimeString();
    }
}

setInterval(updateClock, 1000);
updateClock();


// ACTIVITY LOG
function addActivity(title, description) {
    const activity = document.getElementById("activity");

    if (!activity) return;

    const item = document.createElement("div");
    item.className = "activity-item";

    const dot = document.createElement("span");
    dot.className = "activity-dot";

    const details = document.createElement("div");

    const heading = document.createElement("strong");
    heading.textContent = title;

    const subtitle = document.createElement("small");
    subtitle.textContent = description;

    details.appendChild(heading);
    details.appendChild(subtitle);

    item.appendChild(dot);
    item.appendChild(details);

    activity.prepend(item);

    // Keep the latest 8 events
    while (activity.children.length > 8) {
        activity.removeChild(activity.lastElementChild);
    }
}


// GET REAL NETWORK INFORMATION
async function getNetworkData() {
    const connection = document.getElementById("connection");
    const ip = document.getElementById("ip");

    try {
        const response = await fetch("/api/network");

        if (!response.ok) {
            throw new Error("Server response error");
        }

        const data = await response.json();
// Update PHANTOM network page
const networkIP = document.getElementById("network-ip");
const networkStatus = document.getElementById("network-status");

if (networkIP) {
    networkIP.textContent = data.addresses[0]?.address || "Not detected";
}

if (networkStatus) {
    networkStatus.textContent = data.status;
}
// Update Security Center
const securityStatus = document.getElementById("security-status");

if (securityStatus) {
    securityStatus.textContent =
        data.status === "ONLINE"
        ? "LOCAL NETWORK CONNECTION ACTIVE"
        : "NETWORK CONNECTION UNAVAILABLE";
}
// Update Devices page
const deviceList = document.getElementById("device-list");

if (deviceList) {
    deviceList.innerHTML = "";

    data.addresses.forEach(device => {
        const entry = document.createElement("p");

        entry.textContent =
            `${device.interface} — ${device.address}`;

        deviceList.appendChild(entry);
    });

    if (data.addresses.length === 0) {
        deviceList.textContent = "No network interfaces detected.";
    }
}
        // CONNECTION STATUS
        connection.textContent = data.status;
        connection.className = "stat-value green";

        // LOCAL IP
        if (data.addresses.length > 0) {
            ip.textContent = data.addresses[0].address;
        } else {
            ip.textContent = "NOT FOUND";
        }

        // SYSTEM INFORMATION
        document.getElementById("hostname").textContent =
            data.hostname;

        document.getElementById("platform").textContent =
            data.platform + " / " + data.architecture;

        document.getElementById("browser").textContent =
            navigator.userAgent.includes("Edg")
                ? "Microsoft Edge"
                : navigator.userAgent.includes("Chrome")
                ? "Google Chrome"
                : navigator.userAgent.includes("Firefox")
                ? "Firefox"
                : "Other Browser";

        // FIRST CONNECTION EVENT
        if (!window.phantomConnected) {
            addActivity(
                "Network monitoring connected",
                "System information retrieved successfully"
            );

            window.phantomConnected = true;
        }

    } catch (error) {
        connection.textContent = "OFFLINE";
        connection.className = "stat-value";
        connection.style.color = "#ff4d6d";

        ip.textContent = "UNAVAILABLE";

        if (window.phantomConnected !== false) {
            addActivity(
                "Monitoring connection lost",
                "Unable to reach local server"
            );
        }

        window.phantomConnected = false;

        console.error("PHANTOM:", error);
    }
}


// INITIALIZE SYSTEM
addActivity(
    "PHANTOM initialized",
    "Network monitoring engine starting"
);

getNetworkData();

// Refresh network information every 5 seconds
setInterval(getNetworkData, 5000);
// PHANTOM SIDEBAR NAVIGATION
const navItems = document.querySelectorAll(".nav-item");

const pages = {
    dashboard: null,
    network: document.getElementById("network-page"),
    devices: document.getElementById("devices-page"),
    activity: document.getElementById("activity-page"),
    security: document.getElementById("security-page"),
    about: document.getElementById("about-page")
};

navItems.forEach(item => {
    item.addEventListener("click", () => {
        const page = item.dataset.page;

        navItems.forEach(nav => nav.classList.remove("active"));
        item.classList.add("active");

        // Hide the extra pages
        Object.values(pages).forEach(section => {
            if (section) section.hidden = true;
        });

        // Show the selected page
        if (pages[page]) {
            pages[page].hidden = false;
        }

        // Show the original dashboard only on Dashboard
        document.querySelector(".page-heading").hidden = page !== "dashboard";
        document.querySelector(".stats").hidden = page !== "dashboard";
        document.querySelector(".dashboard-grid").hidden = page !== "dashboard";
        document.querySelector(".information").hidden = page !== "dashboard";

        addActivity("NAVIGATION", `Opened ${page.toUpperCase()} section`);

        console.log("PHANTOM PAGE:", page);
    });
});