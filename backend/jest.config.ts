import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Config } from 'jest';

const configDir = path.dirname(fileURLToPath(import.meta.url));

const config: Config = {
  rootDir: '.',
  roots: ['<rootDir>/src', '<rootDir>/test'],
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
      },
    ],
  },
  extensionsToTreatAsEsm: ['.ts'],
  transformIgnorePatterns: [
    '/node_modules/(?!.*(@faker-js[+/]faker|@nestjs))',
  ],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testEnvironment: 'node',
  globalSetup: path.resolve(configDir, 'test/mongo-global-setup.ts'),
  globalTeardown: path.resolve(configDir, 'test/mongo-global-teardown.ts'),
  testTimeout: 30000,
  verbose: true,
};

export default config;
