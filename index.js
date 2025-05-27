const express = require("express");
const { exec } = require("child_process");
const si = require('systeminformation');
const app = express();
const port = process.env.PORT || 8888;

const logRequest = (req) => {
  const clientIp = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for']?.split(',')[0].trim();
  console.log(`${new Date().toISOString()} - client: ${clientIp} - user-agent: ${req.headers['user-agent']}`);
}

app.get("/cpu", async (req, res) => {
  logRequest(req);

  try {
    const cpuInfo = await si.cpu();
    res.status(200).json(cpuInfo);
  } catch (error) {
    console.error("Error fetching CPU info:", error);
    res.status(500).json({ error: "Failed to fetch CPU info" });
  }
});

app.get("/cpu/speed", async (req, res) => {
  logRequest(req);

  try {
    const cpuSpeed = await si.cpuCurrentSpeed();
    res.status(200).json(cpuSpeed);
  } catch (error) {
    console.error("Error fetching CPU speed:", error);
    res.status(500).json({ error: "Failed to fetch CPU speed" });
  }
});

app.get("/cpu/temperature", async (req, res) => {
  logRequest(req);

  try {
    const temps = await si.cpuTemperature();
    res.status(200).json(temps);
  } catch (error) {
    console.error("Error fetching CPU temperature:", error);
    res.status(500).json({ error: "Failed to fetch CPU temperature" });
  }
});

app.get("/cpu/load", async (req, res) => {
  logRequest(req);

  try {
    const load = await si.currentLoad();
    res.status(200).json(load);
  } catch (error) {
    console.error("Error fetching CPU load:", error);
    res.status(500).json({ error: "Failed to fetch CPU load" });
  }
});

app.get("/memory", async (req, res) => {
  logRequest(req);

  try {
    const memoryInfo = await si.mem();
    res.status(200).json(memoryInfo);
  } catch (error) {
    console.error("Error fetching memory info:", error);
    res.status(500).json({ error: "Failed to fetch memory info" });
  }
});

app.get("/ssd/temperature", (req, res) => {
  logRequest(req);

  exec("sensors -j", (error, stdout, stderr) => {
    if (error) {
      console.error(`Error executing sensors command: ${error}`);
      return res.status(500).json({ error: "Failed to fetch SSD temperature" });
    }
    if (stderr) {
      console.error(`sensors command stderr: ${stderr}`);
    }

    try {
      const sensorsData = JSON.parse(stdout);
      const nvmeData = Object.entries(sensorsData).find(([key]) => key.startsWith('nvme'));

      if (nvmeData) {
        const [, nvmeInfo] = nvmeData;
        const compositeTemp = nvmeInfo.Composite.temp1_input;
        res.status(200).json({
          composite: compositeTemp,
          raw: nvmeData
        });
      } else {
        res.status(404).json({ error: "No NVMe SSD temperature data found" });
      }
    } catch (parseError) {
      console.error("Error parsing sensors output:", parseError);
      res.status(500).json({ error: "Failed to parse sensors data" });
    }
  });
});

app.get("/sensors", async (req, res) => {
  try {
    const sensorData = await si.getAllData();
    res.status(200).json(sensorData);
  } catch (error) {
    console.error("Error fetching sensor data:", error);
    res.status(500).json({ error: "Failed to fetch sensor data" });
  }
});

app.get("/healthcheck", (req, res) => {
  res.send("ok");
});

app.listen(port, () => {
  console.log(`The app is listening on ${port}`);
});
