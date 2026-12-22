// Lets TypeScript accept side-effect CSS imports (e.g. `import "./globals.css"`).
// Needed since TS 6 checks side-effect imports by default (noUncheckedSideEffectImports).
declare module "*.css";
