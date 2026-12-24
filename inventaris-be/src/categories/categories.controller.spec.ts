
import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller.js';
import { CategoriesService } from './categories.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

describe('CategoriesController', () => {
  let controller: CategoriesController;

  const mockCategoriesService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: mockCategoriesService,
        },
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have JwtAuthGuard applied', () => {
    expect(Reflect.getMetadata('__guards__', CategoriesController)).toEqual([
      JwtAuthGuard,
    ]);
  });

  it('should return all categories', async () => {
    const categories = [{ id: '1', name: 'Elektronik' }];
    mockCategoriesService.findAll.mockResolvedValue(categories);

    await expect(controller.findAll()).resolves.toEqual(categories);
  });

  it('should return a category by id', async () => {
    const category = { id: '1', name: 'Elektronik' };
    mockCategoriesService.findOne.mockResolvedValue(category);

    await expect(controller.findOne('1')).resolves.toEqual(category);
  });
});
