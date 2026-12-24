
import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

describe('ProductsController', () => {
  let controller: ProductsController;

  const mockProductsService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: mockProductsService,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have JwtAuthGuard applied', () => {
    expect(Reflect.getMetadata('__guards__', ProductsController)).toEqual([
      JwtAuthGuard,
    ]);
  });

  it('should return all products', async () => {
    const products = [{ id: '1', name: 'Laptop' }];
    mockProductsService.findAll.mockResolvedValue(products);

    await expect(controller.findAll({})).resolves.toEqual(products);
  });

  it('should return a product by id', async () => {
    const product = { id: '1', name: 'Laptop' };
    mockProductsService.findOne.mockResolvedValue(product);

    await expect(controller.findOne('1')).resolves.toEqual(product);
  });
});
