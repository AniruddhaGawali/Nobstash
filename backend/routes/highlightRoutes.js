const express = require('express');
const auth = require('../middleware/authenticate');
const adminAuth = require('../middleware/adminAuthenticate');

const {
  createHighlight,
  deleteHighlight,
  getHighlights,
  editHighlight,
} = require('../controllers/highlightController');

const router = express.Router();

router.get('/:userid', auth, getHighlights);
router.post('/', auth, createHighlight);
router.delete('/:highlightID', auth, deleteHighlight);
router.put('/', auth, editHighlight);

module.exports = router;
