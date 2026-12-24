
import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const mockJwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should register a new user with hashed password', async () => {
    const dto = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    const user = {
      id: 'user-1',
      name: dto.name,
      email: dto.email,
    };

    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue(user);

    const result = await service.register(dto);

    expect(result).toEqual({
      message: 'Registrasi berhasil',
      user,
    });

    const createCall = mockPrisma.user.create.mock.calls[0][0];

    expect(createCall.data.password).not.toBe(dto.password);
    expect(await bcrypt.compare(dto.password, createCall.data.password)).toBe(
      true,
    );
  });

  it('should throw ConflictException when email already exists', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'test@example.com',
    });

    await expect(
      service.register({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it('should login with valid credentials', async () => {
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = {
      id: 'user-1',
      name: 'Test User',
      email: 'test@example.com',
      password: hashedPassword,
    };

    mockPrisma.user.findUnique.mockResolvedValue(user);
    mockJwtService.signAsync.mockResolvedValue('mock-jwt-token');

    const result = await service.login({
      email: user.email,
      password,
    });

    expect(result.access_token).toBe('mock-jwt-token');
    expect(result.user).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
    });

    expect(mockJwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });

    expect(result.user).not.toHaveProperty('password');
  });

  it('should throw UnauthorizedException with invalid credentials', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'wrong@example.com',
        password: 'wrongpassword',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(mockJwtService.signAsync).not.toHaveBeenCalled();
  });
});

