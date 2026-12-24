
import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const mockPrisma = {
    category: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    product: {
      count: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all categories', async () => {
    const categories = [{ id: '1', name: 'Elektronik' }];
    mockPrisma.category.findMany.mockResolvedValue(categories);

    await expect(service.findAll()).resolves.toEqual(categories);
    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  });

  it('should return one category by id', async () => {
    const category = { id: '1', name: 'Elektronik' };
    mockPrisma.category.findUnique.mockResolvedValue(category);

    await expect(service.findOne('1')).resolves.toEqual(category);
  });

  it('should throw NotFoundException when category does not exist', async () => {
    mockPrisma.category.findUnique.mockResolvedValue(null);

    await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
  });

  it('should create a category', async () => {
    const dto = { name: 'Elektronik' };
    const category = { id: '1', ...dto };
    mockPrisma.category.create.mockResolvedValue(category);

    await expect(service.create(dto)).resolves.toEqual(category);
    expect(mockPrisma.category.create).toHaveBeenCalledWith({ data: dto });
  });

  it('should throw ConflictException when creating duplicate category', async () => {
    const error = {
      code: 'P2002',
      clientVersion: '6.19.3',
    };
    mockPrisma.category.create.mockRejectedValue(error);

    await expect(service.create({ name: 'Elektronik' })).rejects.toThrow();
  });

  it('should update a category', async () => {
    const dto = { name: 'Peralatan' };
    const category = { id: '1', ...dto };
    mockPrisma.category.update.mockResolvedValue(category);

    await expect(service.update('1', dto)).resolves.toEqual(category);
  });

  it('should throw NotFoundException when updating missing category', async () => {
    const error = {
      code: 'P2025',
      clientVersion: '6.19.3',
    };
    mockPrisma.category.update.mockRejectedValue(error);

    await expect(service.update('999', { name: 'Baru' })).rejects.toThrow();
  });

  it('should not delete category that is still used by products', async () => {
    mockPrisma.product.count.mockResolvedValue(2);

    await expect(service.remove('1')).rejects.toThrow(ConflictException);
    expect(mockPrisma.category.delete).not.toHaveBeenCalled();
  });

  it('should delete category when no products use it', async () => {
    mockPrisma.product.count.mockResolvedValue(0);
    mockPrisma.category.delete.mockResolvedValue({ id: '1' });

    await expect(service.remove('1')).resolves.toBeUndefined();
    expect(mockPrisma.category.delete).toHaveBeenCalledWith({
      where: { id: '1' },
    });
  });

  it('should propagate unexpected database errors', async () => {
    const error = new Error('Database unavailable');
    mockPrisma.category.findMany.mockRejectedValue(error);

    await expect(service.findAll()).rejects.toThrow('Database unavailable');
  });
});
