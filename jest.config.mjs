import nextJest from "next/jest.js";

// next/jest compile le TypeScript avec SWC et charge next.config.ts et les .env.
const createJestConfig = nextJest({ dir: "./" });

export default createJestConfig({
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
});
