import { packageService } from '../services/package.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../utils/api-error.js';

const uploadBufferToCloudinary = (fileBuffer, folder = 'packages') => {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured) {
      return reject(new Error('Cloudinary credentials are not set in environment variables.'));
    }
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

export const packageController = {
  async getAll(req, res) {
    const result = await packageService.getAllPackages(req.validatedQuery);
    return sendSuccess(res, {
      message: 'Packages fetched successfully',
      data: result,
    });
  },

  async getById(req, res) {
    const pkg = await packageService.getPackageById(req.params.id);
    return sendSuccess(res, {
      message: 'Package fetched successfully',
      data: { package: pkg },
    });
  },

  async getBySlug(req, res) {
    const pkg = await packageService.getPackageBySlug(req.params.slug);
    return sendSuccess(res, {
      message: 'Package fetched successfully',
      data: { package: pkg },
    });
  },

  async create(req, res) {
    const pkg = await packageService.createPackage(req.validatedBody, req.user.id);
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Package template created successfully',
      data: { package: pkg },
    });
  },

  async update(req, res) {
    const pkg = await packageService.updatePackage(req.params.id, req.validatedBody, req.user.id);
    return sendSuccess(res, {
      message: 'Package template updated successfully',
      data: { package: pkg },
    });
  },

  async duplicate(req, res) {
    const pkg = await packageService.duplicatePackage(req.params.id, req.user.id);
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: 'Package template duplicated successfully',
      data: { package: pkg },
    });
  },

  async archive(req, res) {
    const pkg = await packageService.archivePackage(req.params.id, req.user.id);
    return sendSuccess(res, {
      message: 'Package template archived successfully',
      data: { package: pkg },
    });
  },

  async remove(req, res) {
    await packageService.deletePackage(req.params.id);
    return sendSuccess(res, {
      message: 'Package template deleted successfully',
    });
  },

  /**
   * Upload image to Cloudinary from memory buffer.
   */
  async uploadImage(req, res) {
    if (!req.file) {
      throw ApiError.badRequest('Please upload an image file');
    }

    try {
      const url = await uploadBufferToCloudinary(req.file.buffer);
      return sendSuccess(res, {
        message: 'Image uploaded successfully to Cloudinary',
        data: { url },
      });
    } catch (error) {
      throw ApiError.internal(`Failed to upload to Cloudinary: ${error.message}`);
    }
  },
};
