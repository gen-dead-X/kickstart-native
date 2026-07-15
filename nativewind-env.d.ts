/// <reference types="nativewind/types" />

// TypeScript 6.0's stricter side-effect import check (TS2882) requires an
// explicit ambient declaration for CSS side-effect imports (e.g. `import
// './global.css'`), which neither nativewind nor react-native-css-interop
// ship. TypeScript <6.0 didn't enforce this.
declare module '*.css';
