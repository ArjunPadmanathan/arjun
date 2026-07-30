import { prisma } from '../../config/database';
import { ApiError } from '../../utils/apiError';

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { workerProfile: { include: { category: true } } },
  });
  if (!user) throw ApiError.notFound('User not found');
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

export async function updateMe(userId: string, data: { fullName?: string; avatarUrl?: string; email?: string }) {
  return prisma.user.update({ where: { id: userId }, data });
}

interface AddressInput {
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
}

export async function addAddress(userId: string, input: AddressInput) {
  if (input.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }
  return prisma.address.create({ data: { userId, ...input } });
}

export async function listAddresses(userId: string) {
  return prisma.address.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
}

export async function deleteAddress(userId: string, addressId: string) {
  const address = await prisma.address.findUnique({ where: { id: addressId } });
  if (!address || address.userId !== userId) throw ApiError.notFound('Address not found');
  await prisma.address.delete({ where: { id: addressId } });
}
