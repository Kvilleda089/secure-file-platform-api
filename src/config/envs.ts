import 'dotenv/config';
import * as joi from 'joi';

interface EnVars {
  PORT: number;
}

const envsSchema = joi
  .object({
    PORT: joi.number().required(),
  })
  .unknown(true);

const result = envsSchema.validate(process.env);

if (result.error) {
  throw new Error(`Config validation error: ${result.error.message}`);
}

const envVars = result.value as EnVars;

export const env = {
  port: envVars.PORT,
};
