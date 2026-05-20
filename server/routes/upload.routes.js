const express = require('express');
const multer = require('multer');
const { authenticate } = require('../middleware/auth.middleware');
const { uploadImage, uploadAvatar } = require('../controllers/upload.controller');

const router = express.Router();

const storage = multer.diskStorage({});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

router.post('/image', authenticate, upload.single('image'), uploadImage);
router.post('/avatar', authenticate, upload.single('avatar'), uploadAvatar);

module.exports = router;
