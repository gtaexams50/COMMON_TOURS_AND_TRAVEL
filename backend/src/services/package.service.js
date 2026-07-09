import { packageRepository } from '../repositories/package.repository.js';
import { Package } from '../models/package.model.js';
import { ApiError } from '../utils/api-error.js';

const generateSlug = async (name) => {
  let baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // remove special chars
    .replace(/\s+/g, '-') // spaces to hyphens
    .replace(/-+/g, '-') // merge hyphens
    .trim();

  let slug = baseSlug;
  let count = 0;
  while (true) {
    const existing = await Package.findOne({ slug });
    if (!existing) break;
    count++;
    slug = `${baseSlug}-${count}`;
  }
  return slug;
};

export const packageService = {
  /**
   * Create a new package template. Generates unique slug.
   */
  async createPackage(data, userId) {
    const slug = await generateSlug(data.name);

    const packageData = {
      ...data,
      slug,
      createdBy: userId,
    };

    return packageRepository.create(packageData);
  },

  /**
   * Get all packages with pagination.
   */
  async getAllPackages(queryParams) {
    const { page, limit, sort, ...filters } = queryParams;
    return packageRepository.findAll({ filters, page, limit, sort });
  },

  /**
   * Get package by ID.
   */
  async getPackageById(id) {
    const pkg = await packageRepository.findById(id);
    if (!pkg) {
      throw ApiError.notFound('Package template not found');
    }
    return pkg;
  },

  /**
   * Get package by slug (used for public marketing website queries).
   */
  async getPackageBySlug(slug) {
    const pkg = await packageRepository.findBySlug(slug);
    if (!pkg) {
      throw ApiError.notFound('Package template not found');
    }
    return pkg;
  },

  /**
   * Update package template.
   */
  async updatePackage(id, data, userId) {
    const pkg = await packageRepository.findById(id);
    if (!pkg) {
      throw ApiError.notFound('Package template not found');
    }

    // Regenerate slug if name is changed
    const updateData = { ...data };
    if (data.name && data.name !== pkg.name) {
      updateData.slug = await generateSlug(data.name);
    }

    return packageRepository.updateById(id, updateData);
  },

  /**
   * Duplicate / clone package template.
   */
  async duplicatePackage(id, userId) {
    const pkg = await packageRepository.findById(id);
    if (!pkg) {
      throw ApiError.notFound('Package template not found');
    }

    const duplicatedName = `${pkg.name} (Copy)`;
    const slug = await generateSlug(duplicatedName);

    // Convert mongoose document to plain object
    const plainPkg = pkg.toObject();

    // Remove unique identifiers and audit metadata
    delete plainPkg._id;
    delete plainPkg.id;
    delete plainPkg.createdAt;
    delete plainPkg.updatedAt;

    const duplicatedData = {
      ...plainPkg,
      name: duplicatedName,
      slug,
      status: 'DRAFT',
      createdBy: userId,
    };

    return packageRepository.create(duplicatedData);
  },

  /**
   * Archive package template (soft delete from public views).
   */
  async archivePackage(id, userId) {
    const pkg = await packageRepository.findById(id);
    if (!pkg) {
      throw ApiError.notFound('Package template not found');
    }

    return packageRepository.updateById(id, { status: 'ARCHIVED' });
  },

  /**
   * Hard delete package template.
   */
  async deletePackage(id) {
    const pkg = await packageRepository.findById(id);
    if (!pkg) {
      throw ApiError.notFound('Package template not found');
    }

    await packageRepository.deleteById(id);
    return { deleted: true };
  },
};
