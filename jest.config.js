/** @type {import("jest").Config} */
module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testMatch: [
    "**/*.test.ts",
    "**/*.test.tsx",
    "**/*.test.js",
  ],
  testPathIgnorePatterns: ["/node_modules/", "/android/", "/ios/", "/ChipCookie/"],
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native|expo(nent)?|@expo(nent)?/.*|expo-router|@react-navigation/.*))",
  ],
};
