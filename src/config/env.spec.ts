import { envValidationSchema } from './envs';

describe('envValidationSchema', () => {
  it('aplica valores por defecto cuando no hay variables', () => {
    const resultado = envValidationSchema.validate({});
    const valor: unknown = resultado.value;

    expect(resultado.error).toBeUndefined();
    expect(valor).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
      LOG_LEVEL: 'info',
    });
  });

  it('rechaza un NODE_ENV inválido', () => {
    const resultado = envValidationSchema.validate({ NODE_ENV: 'staging' });

    expect(resultado.error).toBeDefined();
  });

  it('rechaza un puerto fuera de rango', () => {
    const resultado = envValidationSchema.validate({ PORT: 70000 });

    expect(resultado.error).toBeDefined();
  });
});
