module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        isolatedModules: true,
        tsconfig: {
          module: 'commonjs',
          esModuleInterop: true,
          allowImportingTsExtensions: false,
          isolatedModules: true,
        },
      },
    ],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testMatch: ['**/*.spec.ts', '**/*.spec.tsx', '**/*.test.ts', '**/*.test.tsx'],
  // Playwright end-to-end specs live in /e2e and must NOT be picked up by Jest.
  testPathIgnorePatterns: ['/node_modules/', '/e2e/'],
  // CSS (modules and plain) is mapped to a stub so unit tests don't pull a
  // real stylesheet pipeline. See src/test/style-mock.cjs.
  moduleNameMapper: {
    '\\.module\\.css$': '<rootDir>/src/test/style-mock.cjs',
    '\\.css$': '<rootDir>/src/test/style-mock.cjs',
  },
};
