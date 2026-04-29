const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dns = require('dns');
const { randomUUID } = require('crypto');
require('dotenv').config();

dns.setServers(["1.1.1.1", "8.8.8.8"]);

global.mongoConnected = false;
global.fallbackItems = global.fallbackItems || [];
global.createFallbackId = global.createFallbackId || (() => randomUUID());

const app = express();
app.use(cors());
app.use(express.json());

const mongoOptions = {
	serverSelectionTimeoutMS: 5000
};

mongoose.connect(process.env.MONGO_URI, mongoOptions)
	.then(() => console.log('MongoDB connected'))
	.catch(err => {
		global.mongoConnected = false;
		console.error('MongoDB connection error:', err && err.message ? err.message : err);
		console.error('Possible causes: Atlas cluster paused, IP not whitelisted, invalid credentials, or network/DNS blocking SRV lookups.');
		console.error('The server will continue with an in-memory fallback so the API stays available.');
	});
const itemRoutes = require('./routes/items');

app.use('/api/items', itemRoutes);
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));