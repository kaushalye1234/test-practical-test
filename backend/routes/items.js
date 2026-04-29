const express = require('express');
const router = express.Router();
const Item = require('../models/Item');

function useFallbackStore() {
	return !global.mongoConnected;
}

function fallbackItems() {
	global.fallbackItems = global.fallbackItems || [];
	return global.fallbackItems;
}

function toFallbackItem(payload, existingId) {
	return {
		_id: existingId || global.createFallbackId(),
		name: payload.name,
		description: payload.description,
		price: Number(payload.price),
	};
}

// GET all items
router.get('/', async (req, res) => {
	try {
		if (useFallbackStore()) {
			return res.json(fallbackItems());
		}

		const items = await Item.find();
		res.json(items);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});
// POST create item
router.post('/', async (req, res) => {
	try {
		if (useFallbackStore()) {
			const newItem = toFallbackItem(req.body);
			fallbackItems().push(newItem);
			return res.status(201).json(newItem);
		}

		const item = new Item({
			name: req.body.name,
			description: req.body.description,
			price: req.body.price,
		});

		const newItem = await item.save();
		res.status(201).json(newItem);
	} catch (err) {
		res.status(400).json({ message: err.message });
	}
});
// DELETE item
router.delete('/:id', async (req, res) => {
	try {
		if (useFallbackStore()) {
			const nextItems = fallbackItems().filter(item => item._id !== req.params.id);
			global.fallbackItems = nextItems;
			return res.json({ message: 'Item deleted' });
		}

		await Item.findByIdAndDelete(req.params.id);
		res.json({ message: 'Item deleted' });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});
// PUT update item
router.put('/:id', async (req, res) => {
	try {
		if (useFallbackStore()) {
			const index = fallbackItems().findIndex(item => item._id === req.params.id);
			if (index === -1) {
				return res.status(404).json({ message: 'Item not found' });
			}

			const current = fallbackItems()[index];
			const updated = {
				...current,
				...req.body,
				price: req.body.price !== undefined ? Number(req.body.price) : current.price,
			};

			fallbackItems()[index] = updated;
			return res.json(updated);
		}

		const updated = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
		res.json(updated);
	} catch (err) {
		res.status(400).json({ message: err.message });
	}
});
module.exports = router;