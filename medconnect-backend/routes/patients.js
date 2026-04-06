const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.post('/', authenticate, authorize('admin', 'doctor', 'lab_technician'), patientController.createPatient);
router.get('/', authenticate, patientController.getPatients);
router.get('/search', authenticate, patientController.searchPatients);
router.get('/:id', authenticate, patientController.getPatient);
router.put('/:id', authenticate, authorize('admin', 'doctor'), patientController.updatePatient);
router.delete('/:id', authenticate, authorize('admin', 'doctor'), patientController.deletePatient);

module.exports = router;