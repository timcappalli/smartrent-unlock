import express from 'express';
import dotenv from 'dotenv';
import { SmartRentClient } from './SmartRentClient.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const requiredEnvVars = ['SR_EMAIL', 'SR_PASSWORD', 'API_USERNAME', 'API_PASSWORD'];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    console.error(`Error: Missing required environment variables: ${missingEnvVars.join(', ')}`);
    process.exit(1);
}

app.use(express.json());

const basicAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Basic ')) {
        res.setHeader('WWW-Authenticate', 'Basic');
        return res.status(401).json({ error: 'Authentication required.' });
    }

    const auth = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
    const user = auth[0];
    const pass = auth[1];

    if (user === process.env.API_USERNAME && pass === process.env.API_PASSWORD) {
        next();
    } else {
        res.setHeader('WWW-Authenticate', 'Basic');
        return res.status(401).json({ error: 'Authentication failed.' });
    }
};

app.use(basicAuth);

const client = new SmartRentClient({
    email: process.env.SR_EMAIL,
    password: process.env.SR_PASSWORD,
});

app.post('/smartrent/lock/status', async (req, res) => {
    try {
        const { deviceId } = req.body;
        if (!deviceId) return res.status(400).json({ error: 'deviceId is required in the request body.' });
        const response = await client.getLockStatus(deviceId);

        if (response && Array.isArray(response.attributes)) {
            const lockedAttr = response.attributes.find(attr => attr.name === 'locked');
            if (lockedAttr) {
                return res.json(lockedAttr);
            }
        }

        res.json(response);
    } catch (error) {
        console.error('Error fetching lock status:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/smartrent/lock/unlock', async (req, res) => {
    try {
        const { deviceId } = req.body;
        if (!deviceId) return res.status(400).json({ error: 'deviceId is required in the request body.' });
        const response = await client.unlockLock(deviceId);

        if (response && Array.isArray(response.attributes)) {
            const lockedAttr = response.attributes.find(attr => attr.name === 'locked');
            if (lockedAttr) {
                return res.json(lockedAttr);
            }
        }

        res.json(response);
    } catch (error) {
        console.error('Error unlocking the lock:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/smartrent/lock/lock', async (req, res) => {
    try {
        const { deviceId } = req.body;
        if (!deviceId) return res.status(400).json({ error: 'deviceId is required in the request body.' });
        const response = await client.lockLock(deviceId);

        if (response && Array.isArray(response.attributes)) {
            const lockedAttr = response.attributes.find(attr => attr.name === 'locked');
            if (lockedAttr) {
                return res.json(lockedAttr);
            }
        }

        res.json(response);
    } catch (error) {
        console.error('Error locking the lock:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`SmartRent middleware listening on port ${port}`);
});
