const mqtt = require('mqtt');
const { WebSocketServer } = require('ws');
const express = require('express');

const MQTT_BROKER = 'mqtt://test.mosquitto.org';
const MQTT_TOPIC = 'data';
const WS_PORT = 3000;
const HTTP_PORT = 8080;

const wss = new WebSocketServer({ port: WS_PORT });
const app = express();
app.use(express.static('public'));
const clients = new Set();

const mqttClient = mqtt.connect(MQTT_BROKER);

// MQTT
mqttClient.on('connect', () => {
    console.log(`Connected to MQTT broker: ${MQTT_BROKER}`);
    mqttClient.subscribe(MQTT_TOPIC, (err) => {
        if (err) {
            console.error('MQTT subscribe error:', err);
        } else {
            console.log(`Subscribed to topic: "${MQTT_TOPIC}"`);
        }
    });
});

mqttClient.on('error', (err) => {
    console.error('MQTT connection error:', err);
});

mqttClient.on('message', (topic, message) => {
    if (topic !== MQTT_TOPIC) return;

    try {
        const payload = JSON.parse(message.toString());
        const { temperature, humidity } = payload;

        const data = JSON.stringify({
            temperature,
            humidity,
            timestamp: new Date().toISOString(),
        });

        console.log('Received:', data);

        // Send to clients WebSocket
        for (const ws of clients) {
            if (ws.readyState === ws.OPEN) {
                ws.send(data);
            }
        }
    } catch (err) {
        console.error('Failed to parse MQTT message:', err.message);
    }
});

// WebSocket init
wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    clients.add(ws);

    ws.on('close', () => {
        console.log('WebSocket client disconnected');
        clients.delete(ws);
    });
});


// Express
app.listen(HTTP_PORT, () => {
    console.log(`WebSocket server listening on ws://localhost:${WS_PORT}`);
    console.log(`HTTP server running at http://localhost:${HTTP_PORT}`);
});

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});
