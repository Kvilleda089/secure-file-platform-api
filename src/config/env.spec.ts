import { envValidationSchema } from './envs';

const required = {
  CORS_ORIGINS: 'http://localhost:5173',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
};

const validate = (values: object) =>
  envValidationSchema.validate({ ...required, ...values });

describe('envValidationSchema', () => {
  it('aplica los valores por defecto', () => {
    const resultado = validate({});
    const valor: unknown = resultado.value;

    expect(resultado.error).toBeUndefined();
    expect(valor).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
      LOG_LEVEL: 'info',
      STORAGE_PATH: './storage',
    });
  });

  it('exige las variables obligatorias', () => {
    expect(envValidationSchema.validate({}).error).toBeDefined();
  });

  it('rechaza un NODE_ENV inválido', () => {
    expect(validate({ NODE_ENV: 'staging' }).error).toBeDefined();
  });

  it('rechaza un puerto fuera de rango', () => {
    expect(validate({ PORT: 70000 }).error).toBeDefined();
  });
});
