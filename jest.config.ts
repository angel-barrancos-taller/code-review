import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config = async (): Promise<Config> => {
  const base = await createJestConfig({})();

  const moduleNameMapper = {
    ...base.moduleNameMapper,
    "^@/(.*)$": "<rootDir>/$1",
  };

  return {
    ...base,
    moduleNameMapper,
    projects: [
      {
        ...base,
        moduleNameMapper,
        displayName: "node",
        testEnvironment: "node",
        testMatch: [
          "<rootDir>/lib/**/*.test.ts",
          "<rootDir>/app/**/route.test.ts",
        ],
      },
      {
        ...base,
        moduleNameMapper,
        displayName: "jsdom",
        testEnvironment: "jsdom",
        testMatch: [
          "<rootDir>/components/**/*.test.tsx",
          "<rootDir>/app/**/*.test.tsx",
        ],
        setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
      },
    ],
  };
};

export default config;
