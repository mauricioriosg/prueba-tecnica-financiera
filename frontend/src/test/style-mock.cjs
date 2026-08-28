// Jest runtime mock for CSS (modules and plain). Returns a Proxy so that
// `styles.foo` resolves to the string "foo" — enough for class-name usage in
// unit tests without pulling a real CSS pipeline.
module.exports = new Proxy({}, { get: (_target, prop) => (typeof prop === 'string' ? prop : '') });
