
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { APP_GUARD } from '@nestjs/core';

describe('Auth + Inventaris (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const runId = randomUUID();
  const email = `e2e-${runId}@example.com`;
  const password = 'password123';
  const categoryName = `e2e-kategori-${runId}`;
  const sku = `E2E-${runId}`;

  let accessToken: string;
  let categoryId: string;
  let productId: string;

  beforeAll(async () => {
   const moduleFixture: TestingModule = await Test.createTestingModule({
  imports: [AppModule],
})
  .overrideProvider(APP_GUARD)
  .useValue({ canActivate: () => true })
  .compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    prisma = moduleFixture.get(PrismaService);
  });

 afterAll(async () => {
  if (prisma) {
    await prisma.product.deleteMany({ where: { sku } });

    await prisma.category.deleteMany({
      where: {
        OR: [
          { name: categoryName },
          { name: `${categoryName}-updated` },
        ],
      },
    });

    await prisma.user.deleteMany({ where: { email } });
  }

  await app?.close();
});

  describe('proteksi dan autentikasi', () => {
    it('GET /products tanpa token -> 401', async () => {
      await request(app.getHttpServer()).get('/products').expect(401);
    });

    it('GET /categories tanpa token -> 401', async () => {
      await request(app.getHttpServer()).get('/categories').expect(401);
    });

    it('POST /auth/register -> 201', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'E2E User',
          email,
          password,
        })
        .expect(201);

      expect(res.body.message).toBe('Registrasi berhasil');
      expect(res.body.user.email).toBe(email);
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('POST /auth/register dengan email sama -> 409', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'E2E User',
          email,
          password,
        })
        .expect(409);
    });

    it('POST /auth/login dengan data benar -> 201', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(201);

      expect(res.body.access_token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe(email);

      accessToken = res.body.access_token;
    });

    it('POST /auth/login dengan password salah -> 401', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'password-salah' })
        .expect(401);
    });

    it('POST /auth/register dengan DTO tidak valid -> 400', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: '',
          email: 'bukan-email',
          password: '123',
        })
        .expect(400);
    });
  });

  describe('categories CRUD', () => {
    it('POST /categories -> 201', async () => {
      const res = await request(app.getHttpServer())
        .post('/categories')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: categoryName })
        .expect(201);

      expect(res.body.name).toBe(categoryName);
      categoryId = res.body.id;
    });

    it('GET /categories -> 200', async () => {
      const res = await request(app.getHttpServer())
        .get('/categories')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: categoryId }),
        ]),
      );
    });

    it('GET /categories/:id -> 200', async () => {
      const res = await request(app.getHttpServer())
        .get(`/categories/${categoryId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.id).toBe(categoryId);
    });

    it('PATCH /categories/:id -> 200', async () => {
      const updatedName = `${categoryName}-updated`;

      const res = await request(app.getHttpServer())
        .patch(`/categories/${categoryId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: updatedName })
        .expect(200);

      expect(res.body.name).toBe(updatedName);
    });

    it('GET /categories/:id tidak ditemukan -> 404', async () => {
      await request(app.getHttpServer())
        .get('/categories/00000000-0000-4000-8000-000000000000')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  describe('products CRUD', () => {
    it('POST /products -> 201', async () => {
      const res = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Produk E2E',
          sku,
          price: 10000,
          stock: 10,
          minStock: 2,
          categoryId,
        })
        .expect(201);

      expect(res.body.sku).toBe(sku);
      productId = res.body.id;
    });

    it('GET /products -> 200', async () => {
      const res = await request(app.getHttpServer())
        .get('/products')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: productId }),
        ]),
      );
    });

    it('GET /products/:id -> 200', async () => {
      const res = await request(app.getHttpServer())
        .get(`/products/${productId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.id).toBe(productId);
    });

    it('PATCH /products/:id -> 200', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/products/${productId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Produk E2E Updated' })
        .expect(200);

      expect(res.body.name).toBe('Produk E2E Updated');
    });

       describe('pagination (skip/take)', () => {
      it('GET /products?take=1 -> paling banyak 1 baris', async () => {
        const res = await request(app.getHttpServer())
          .get('/products?take=1')
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200);

        expect(res.body.length).toBeLessThanOrEqual(1);
      });

      it('GET /products?categoryId=...&take=1 -> produk milik kategori test', async () => {
        const res = await request(app.getHttpServer())
          .get(`/products?categoryId=${categoryId}&skip=0&take=1`)
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200);

        expect(res.body).toHaveLength(1);
        expect(res.body[0].id).toBe(productId);
      });

      it('GET /products?categoryId=...&skip=1 -> kosong', async () => {
        const res = await request(app.getHttpServer())
          .get(`/products?categoryId=${categoryId}&skip=1`)
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200);

        expect(res.body).toEqual([]);
      });

      it('GET /products?take=101 -> 400', async () => {
        await request(app.getHttpServer())
          .get('/products?take=101')
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(400);
      });

      it('GET /products?skip=-1 -> 400', async () => {
        await request(app.getHttpServer())
          .get('/products?skip=-1')
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(400);
      });

      it('GET /products?take=abc -> 400', async () => {
        await request(app.getHttpServer())
          .get('/products?take=abc')
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(400);
      });
    });

    it('DELETE /products/:id -> 204', async () => {
      await request(app.getHttpServer())
        .delete(`/products/${productId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(204);

      productId = '';
    });

    it('DELETE /categories/:id -> 204', async () => {
      await request(app.getHttpServer())
        .delete(`/categories/${categoryId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(204);

      categoryId = '';
    });
  });
});
