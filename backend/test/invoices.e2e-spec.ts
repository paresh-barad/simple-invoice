import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { User } from '../src/users/entities/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

describe('Invoices workflow (e2e)', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let accessToken: string;
  const testEmail = 'e2e@test.com';
  const testPassword = 'Test@12345';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User),
    );

    const existing = await userRepository.findOne({ where: { email: testEmail } });
    if (!existing) {
      const passwordHash = await bcrypt.hash(testPassword, 10);
      await userRepository.save({
        email: testEmail,
        passwordHash,
        fullname: 'E2E User',
      });
    }

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: testEmail, password: testPassword })
      .expect(200);

    accessToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates an invoice and verifies it appears in the list', async () => {
    const invoiceNumber = `E2E-${Date.now()}`;

    const createResponse = await request(app.getHttpServer())
      .post('/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        invoiceNumber,
        invoiceDate: '2026-06-01',
        dueDate: '2026-06-15',
        currency: 'AUD',
        customer: {
          fullname: 'E2E Customer',
          email: 'e2e-customer@example.com',
        },
        item: {
          name: 'Integration Test Item',
          quantity: 2,
          rate: 500,
        },
        taxPercent: 10,
        discount: 0,
      })
      .expect(201);

    expect(createResponse.body.status).toBe('Draft');
    expect(createResponse.body.totalAmount).toBe(1100);
    expect(createResponse.body.invoiceSubTotal).toBe(1000);

    const listResponse = await request(app.getHttpServer())
      .get(`/invoices?keyword=${invoiceNumber}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(listResponse.body.data.length).toBeGreaterThan(0);
    expect(listResponse.body.data[0].invoiceNumber).toBe(invoiceNumber);
  });

  it('rejects duplicate invoice numbers', async () => {
    const invoiceNumber = `DUP-${Date.now()}`;

    await request(app.getHttpServer())
      .post('/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        invoiceNumber,
        invoiceDate: '2026-06-01',
        dueDate: '2026-06-15',
        currency: 'AUD',
        customer: {
          fullname: 'Duplicate Test',
          email: 'dup@example.com',
        },
        item: { name: 'Item', quantity: 1, rate: 100 },
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/invoices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        invoiceNumber,
        invoiceDate: '2026-06-01',
        dueDate: '2026-06-15',
        currency: 'AUD',
        customer: {
          fullname: 'Duplicate Test',
          email: 'dup@example.com',
        },
        item: { name: 'Item', quantity: 1, rate: 100 },
      })
      .expect(409);
  });
});
