const express = require('express');
const router = express.Router();
const multer = require('multer');
const reportController = require('../controllers/reportController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

router.post('/upload', authenticate, authorize('admin', 'doctor', 'lab_technician'), upload.single('file'), reportController.uploadReport);
router.get('/patient/:patientId', authenticate, reportController.getReports);
router.get('/types', authenticate, reportController.getReportTypes);
router.get('/:id', authenticate, reportController.getReport);
router.delete('/:id', authenticate, authorize('admin', 'doctor', 'lab_technician'), reportController.deleteReport);

module.exports = router;