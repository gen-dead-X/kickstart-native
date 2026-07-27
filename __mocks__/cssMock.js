// Jest can't parse raw CSS / Tailwind directives (e.g. `@tailwind base;`).
// This stub is used via `moduleNameMapper` in jest.config.js so that
// `import '../global.css'` resolves to an empty module during tests instead
// of failing to parse. Tests in this app never assert on CSS class names.
module.exports = {};
