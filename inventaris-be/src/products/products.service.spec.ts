
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('ProductsService', () => {
  let service: ProductsService;

const mockMinStockField = { mockField: 'minStock' };

  const mockPrisma = {
    product: {
      fields: {
        minStock: mockMinStockField,
      },
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all products', async () => {
  const products = [{ id: '1', name: 'Laptop', stock: 10, minStock: 2 }];
  mockPrisma.product.findMany.mockResolvedValue(products);

  await expect(service.findAll({})).resolves.toEqual(products);

  expect(mockPrisma.product.findMany).toHaveBeenCalledWith({
    where: {
      categoryId: undefined,
      name: undefined,
    },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    skip: 0,
    take: 20,
  });
});

  it('should filter products by category', async () => {
    mockPrisma.product.findMany.mockResolvedValue([]);

    await service.findAll({ categoryId: 'category-1' });

    expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          categoryId: 'category-1',
        }),
      }),
    );
  });

  it('should search products by name', async () => {
    mockPrisma.product.findMany.mockResolvedValue([]);

    await service.findAll({ search: 'Laptop' });

    expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          name: { contains: 'Laptop', mode: 'insensitive' },
        }),
      }),
    );
  });

  it('should filter products with low stock in database', async () => {
  const mockMinStockField = { mockField: 'minStock' };

  mockPrisma.product.fields = {
    minStock: mockMinStockField,
  };

  mockPrisma.product.findMany.mockResolvedValue([]);

  await service.findAll({ lowStock: true });

  expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({
        stock: { lte: mockMinStockField },
      }),
      skip: 0,
      take: 20,
    }),
  );
});

  it('should return one product by id', async () => {
    const product = { id: '1', name: 'Laptop' };
    mockPrisma.product.findUnique.mockResolvedValue(product);

    await expect(service.findOne('1')).resolves.toEqual(product);

    expect(mockPrisma.product.findUnique).toHaveBeenCalledWith({
      where: { id: '1' },
      include: { category: true },
    });
  });

  it('should throw NotFoundException when product does not exist', async () => {
    mockPrisma.product.findUnique.mockResolvedValue(null);

    await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
  });

  it('should create a product', async () => {
    const dto = {
      name: 'Laptop',
      sku: 'LPT-001',
      price: 10000000,
      categoryId: 'category-1',
    };
    const product = { id: '1', ...dto };

    mockPrisma.product.create.mockResolvedValue(product);

    await expect(service.create(dto)).resolves.toEqual(product);

    expect(mockPrisma.product.create).toHaveBeenCalledWith({
      data: dto,
      include: { category: true },
    });
  });

  it('should propagate errors when creating a product fails', async () => {
    const error = new Error('Create failed');
    mockPrisma.product.create.mockRejectedValue(error);

    await expect(
      service.create({
        name: 'Laptop',
        sku: 'LPT-001',
        price: 10000000,
        categoryId: 'category-1',
      }),
    ).rejects.toThrow('Create failed');
  });

  it('should update a product', async () => {
    const dto = { name: 'Laptop Updated' };
    const product = { id: '1', ...dto };

    mockPrisma.product.update.mockResolvedValue(product);

    await expect(service.update('1', dto)).resolves.toEqual(product);

    expect(mockPrisma.product.update).toHaveBeenCalledWith({
      where: { id: '1' },
      data: dto,
      include: { category: true },
    });
  });

  it('should propagate errors when updating a product fails', async () => {
    const error = new Error('Update failed');
    mockPrisma.product.update.mockRejectedValue(error);

    await expect(
      service.update('1', { name: 'Updated' }),
    ).rejects.toThrow('Update failed');
  });

  it('should remove a product', async () => {
    mockPrisma.product.delete.mockResolvedValue({ id: '1' });

    await expect(service.remove('1')).resolves.toBeUndefined();

    expect(mockPrisma.product.delete).toHaveBeenCalledWith({
      where: { id: '1' },
    });
  });

  it('should propagate errors when deleting a product fails', async () => {
    const error = new Error('Delete failed');
    mockPrisma.product.delete.mockRejectedValue(error);

    await expect(service.remove('1')).rejects.toThrow('Delete failed');
  });
});
