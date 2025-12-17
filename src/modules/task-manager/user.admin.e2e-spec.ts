import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/database/entity';
import { AppModule } from 'src/app.module';
import { UserRole } from 'src/core/enums/user-role.enum';

describe('UserController (e2e) - Admin User Management', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let adminToken: string;
  let userToken: string;
  let adminUser: User;
  let regularUser: User;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User),
    );

    // Clean up previous test users
    await userRepository.delete({
      email: 'admin@test.com',
    });
    await userRepository.delete({
      email: 'user@test.com',
    });

    // Create an admin and a regular user
    const hashedPassword = await bcrypt.hash('password123', 10);
    adminUser = userRepository.create({
      username: 'testadmin',
      email: 'admin@test.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      plan: 'premium',
    });
    await userRepository.save(adminUser);

    regularUser = userRepository.create({
      username: 'testuser',
      email: 'user@test.com',
      password: hashedPassword,
      role: UserRole.USER,
      plan: 'free',
    });
    await userRepository.save(regularUser);

    // Login as admin to get token
    const adminLoginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ usernameOrEmail: 'admin@test.com', password: 'password123' });
    adminToken = adminLoginRes.body.accessToken;

    // Login as regular user to get token
    const userLoginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ usernameOrEmail: 'user@test.com', password: 'password123' });
    userToken = userLoginRes.body.accessToken;
  });

  afterAll(async () => {
    await userRepository.delete(adminUser.id);
    await userRepository.delete(regularUser.id);
    await app.close();
  });

  describe('[GET /users]', () => {
    it('should allow an admin to get all users', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThanOrEqual(2);
          expect(res.body[0]).not.toHaveProperty('password');
        });
    });

    it('should forbid a non-admin user from getting all users', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  describe('[GET /users/:id]', () => {
    it('should allow an admin to get a user by ID', () => {
      return request(app.getHttpServer())
        .get(`/users/${regularUser.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(regularUser.id);
          expect(res.body.email).toBe(regularUser.email);
        });
    });

    it('should forbid a non-admin user from getting a user by ID', () => {
      return request(app.getHttpServer())
        .get(`/users/${adminUser.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  describe('[PUT /users/:id]', () => {
    it('should allow an admin to update a user', () => {
      return request(app.getHttpServer())
        .put(`/users/${regularUser.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ firstName: 'UpdatedFirstName' })
        .expect(200)
        .expect((res) => {
          expect(res.body.firstName).toBe('UpdatedFirstName');
        });
    });

    it('should forbid a non-admin user from updating another user', () => {
      return request(app.getHttpServer())
        .put(`/users/${adminUser.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ firstName: 'AttemptedUpdate' })
        .expect(403);
    });
  });

  describe('[DELETE /users/:id]', () => {
    let userToDelete: User;

    beforeAll(async () => {
      // Create a user specifically for deletion test
      const hashedPassword = await bcrypt.hash('password123', 10);
      userToDelete = userRepository.create({
        username: 'todelete',
        email: 'delete@test.com',
        password: hashedPassword,
        role: UserRole.USER,
        plan: 'free',
      });
      await userRepository.save(userToDelete);
    });

    it('should forbid a non-admin user from deleting a user', () => {
      return request(app.getHttpServer())
        .delete(`/users/${userToDelete.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });

    it('should allow an admin to delete a user', () => {
      return request(app.getHttpServer())
        .delete(`/users/${userToDelete.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
    });

    it('should return 404 when trying to get the deleted user', () => {
      return request(app.getHttpServer())
        .get(`/users/${userToDelete.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });
});