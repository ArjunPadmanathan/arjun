import { prisma } from '../../config/database';
import { ApiError } from '../../utils/apiError';

function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function list() {
  return prisma.serviceCategory.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });
}

/**
 * Lets a worker submit a profession not yet in the catalogue ("unlimited
 * custom professions" from the spec). It's created inactive + flagged
 * isCustom so it only appears in search after an admin approves it —
 * otherwise the category list becomes an open spam vector.
 */
export async function submitCustom(name: string) {
  const slug = slugify(name);
  if (!slug) throw ApiError.badRequest('Invalid profession name');

  const existing = await prisma.serviceCategory.findUnique({ where: { slug } });
  if (existing) return existing;

  return prisma.serviceCategory.create({
    data: { name: name.trim(), slug, isCustom: true, isActive: false },
  });
}
