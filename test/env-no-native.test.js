// Runs the main suites again in a process where RegExp.escape does not
// exist when escapecat is first loaded, as on Node 18 to 22 and older
// browsers. Test files run in separate processes, so this is isolated.
delete RegExp.escape;

await import('./spec.test.js');
await import('./regexp.test.js');
await import('./install.test.js');
await import('./cjs.test.js');
