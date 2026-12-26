import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaExceptionFilter } from '../src/database/common/prisma-exception.filter';

// Usuarios ficticios de la migración test_data
const PASSWORD = 'Prueba.2026!';
const USERS = {
  admin: 'admin@example.com',
  manager: 'gerente@example.com',
  head: 'jefe.finanzas@example.com',
  finance: 'estandar.finanzas@example.com',
  operations: 'estandar.operaciones@example.com',
};
type Role = keyof typeof USERS;
const ROLES = Object.keys(USERS) as Role[];

// De quién puede ver archivos cada uno
const VISIBLE: Record<Role, Role[]> = {
  admin: ROLES,
  manager: ['manager', 'head', 'finance'],
  head: ['head', 'finance'],
  finance: ['finance'],
  operations: ['operations'],
};

describe('Permisos por rol (e2e)', () => {
  let app: INestApplication<App>;
  const sessions = {} as Record<Role, ReturnType<typeof request.agent>>;
  const files = {} as Record<Role, string>;

  const login = async (role: Role) => {
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send({ identifier: USERS[role], password: PASSWORD })
      .expect(200);
    return agent;
  };

  const upload = async (role: Role) => {
    const response = await sessions[role]
      .post('/files')
      .attach('file', Buffer.from('%PDF-1.4 prueba'), `e2e-${role}.pdf`)
      .expect(201);
    return (response.body as { data: { id: string } }).data.id;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    // Misma configuración que main.ts
    app = moduleRef.createNestApplication({ logger: false });
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new PrismaExceptionFilter());
    await app.init();

    for (const role of ROLES) {
      sessions[role] = await login(role);
      files[role] = await upload(role);
    }
  }, 30000);

  afterAll(async () => {
    for (const id of Object.values(files)) {
      await sessions.admin?.delete(`/files/${id}`);
    }
    await app?.close();
  });

  it('health responde 200 sin sesión', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);
  });

  describe('Sin sesión', () => {
    it.each(['/files', '/users', '/audit-logs'])(
      '%s responde 401',
      async (path) => {
        await request(app.getHttpServer()).get(path).expect(401);
      },
    );

    it('credenciales inválidas responden 401', async () => {
      // Correo distinto en cada ejecución, para no activar el bloqueo
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          identifier: `nadie${Date.now()}@example.com`,
          password: PASSWORD,
        })
        .expect(401);
    });
  });

  describe('Ver y descargar archivos', () => {
    const cases = ROLES.flatMap((viewer) =>
      ROLES.map((owner) => ({
        viewer,
        owner,
        status: VISIBLE[viewer].includes(owner) ? 200 : 404,
      })),
    );

    it.each(cases)(
      '$viewer sobre archivo de $owner: $status',
      async ({ viewer, owner, status }) => {
        const url = `/files/${files[owner]}`;

        await sessions[viewer].get(`${url}/view`).expect(status);
        await sessions[viewer].get(`${url}/download`).expect(status);
      },
    );
  });

  describe('Administración e historial', () => {
    it.each(ROLES)('%s en usuarios, áreas y roles', async (role) => {
      const status = role === 'admin' ? 200 : 403;

      for (const path of ['/users', '/areas', '/roles']) {
        await sessions[role].get(path).expect(status);
      }
    });

    it.each(ROLES)('%s en el historial', async (role) => {
      const status = role === 'admin' || role === 'manager' ? 200 : 403;

      await sessions[role].get('/audit-logs').expect(status);
    });
  });

  // Se ejecuta en orden: al final se elimina el archivo de finanzas
  describe('Eliminar archivos', () => {
    const remove = (role: Role, owner: Role) =>
      sessions[role].delete(`/files/${files[owner]}`);

    it('un estándar de otra área no lo encuentra', async () => {
      await remove('operations', 'finance').expect(404);
    });

    it('el jefe lo ve, pero no puede eliminarlo', async () => {
      await remove('head', 'finance').expect(403);
    });

    it('el gerente del área sí lo elimina', async () => {
      await remove('manager', 'finance').expect(200);
      await sessions.finance.get(`/files/${files.finance}/view`).expect(404);
    });

    it('el gerente no alcanza archivos de otra área', async () => {
      await remove('manager', 'operations').expect(404);
    });

    it('un estándar elimina lo propio', async () => {
      await remove('operations', 'operations').expect(200);
    });

    it('el administrador elimina el de cualquiera', async () => {
      await remove('admin', 'head').expect(200);
    });
  });

  describe('Cerrar sesión', () => {
    it('la sesión deja de servir', async () => {
      const agent = await login('operations');

      await agent.post('/auth/logout').expect((res) => {
        if (res.status >= 300) throw new Error(`logout ${res.status}`);
      });
      await agent.get('/files').expect(401);
    });
  });
});
