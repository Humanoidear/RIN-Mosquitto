const mqtt = require('mqtt');

const MQTT_BROKER = 'mqtt://test.mosquitto.org';
const MQTT_TOPIC = 'data';
const INTERVAL_MS = 2000;

const client = mqtt.connect(MQTT_BROKER);

function randomBetween(min, max) {
    return +(min + Math.random() * (max - min)).toFixed(1);
}

client.on('connect', () => {
    console.log(`Connected to ${MQTT_BROKER}`);
    console.log(`Publishing to "${MQTT_TOPIC}" every ${INTERVAL_MS / 1000}s\n`);

    setInterval(() => {
        const payload = {
            temperature: randomBetween(18, 35),
            humidity: randomBetween(30, 90),
        };

        const message = JSON.stringify(payload);
        client.publish(MQTT_TOPIC, message);
        console.log('Sent:', message);
    }, INTERVAL_MS);
});

client.on('error', (err) => {
    console.error('MQTT error:', err);
});
