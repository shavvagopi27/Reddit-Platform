const cloudinary = require('../utils/cloudinary');
const { AppError } = require('../middleware/errorHandler');

const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('No file provided', 400);

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'reddit-clone',
      transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }],
    });

    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('No file provided', 400);

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'reddit-clone/avatars',
      transformation: [{ width: 200, height: 200, crop: 'fill', gravity: 'face', quality: 'auto' }],
    });

    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadImage, uploadAvatar };
