const express = require('express');
const { createColumn, updateColumn, deleteColumn, getAllColumns } = require('../controllers/columnController');

const router = express.Router();

router.post('/', createColumn);
router.put('/:uuid', updateColumn);
router.delete('/:uuid', deleteColumn);
router.get('/', getAllColumns);

module.exports = router;