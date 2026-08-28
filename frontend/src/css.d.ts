// Ambient declarations so TypeScript and ts-jest understand CSS imports.
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module '*.css';
