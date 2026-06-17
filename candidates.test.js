const assert = require('assert');
const { getCandidates, toPascal, toSnake } = require('./candidates');

let passed = 0;
let failed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`  ✓ ${description}`);
    passed++;
  } catch (e) {
    console.error(`  ✗ ${description}`);
    console.error(`    ${e.message}`);
    failed++;
  }
}

function eq(actual, expected) {
  assert.deepStrictEqual(actual, expected);
}

// --- toPascal ---
console.log('\ntoPascal');
test('single word',            () => eq(toPascal('foo'),            'Foo'));
test('snake_case',             () => eq(toPascal('my_class'),       'MyClass'));
test('multi word',             () => eq(toPascal('create_square_command_handler'), 'CreateSquareCommandHandler'));

// --- toSnake ---
console.log('\ntoSnake');
test('single word',            () => eq(toSnake('Foo'),             'foo'));
test('PascalCase',             () => eq(toSnake('MyClass'),         'my_class'));
test('consecutive uppercase',  () => eq(toSnake('MyHTTPClient'),    'my_http_client'));

// --- getCandidates: test → source ---
console.log('\ntest → source');
test('pytest prefix .py',      () => eq(getCandidates('test_foo',            '.py'), ['foo.py']));
test('pytest prefix nested',   () => eq(getCandidates('test_create_square_command_handler', '.py'), ['create_square_command_handler.py']));
test('snake suffix .py',       () => eq(getCandidates('foo_test',            '.py'), ['foo.py']));
test('PascalCase prefix .py',  () => eq(getCandidates('TestMyClass',         '.py'), ['MyClass.py', 'my_class.py']));
test('PascalCase suffix .py',  () => eq(getCandidates('MyClassTest',         '.py'), ['MyClass.py', 'my_class.py']));
test('dot notation .test.ts',  () => eq(getCandidates('foo.test',            '.ts'), ['foo.ts']));
test('dot notation .spec.ts',  () => eq(getCandidates('foo.spec',            '.ts'), ['foo.ts']));
test('dot notation .test.js',  () => eq(getCandidates('my_service.test',     '.js'), ['my_service.js']));

// --- getCandidates: source → test ---
console.log('\nsource → test');
test('snake .py: first candidate is pytest prefix',
  () => eq(getCandidates('foo', '.py')[0], 'test_foo.py'));
test('snake .py: includes all conventions',
  () => eq(getCandidates('foo', '.py'), ['test_foo.py', 'foo_test.py', 'foo.test.py', 'foo.spec.py', 'TestFoo.py', 'FooTest.py']));
test('snake multi-word .py',
  () => eq(getCandidates('my_class', '.py'), ['test_my_class.py', 'my_class_test.py', 'my_class.test.py', 'my_class.spec.py', 'TestMyClass.py', 'MyClassTest.py']));
test('PascalCase .py',
  () => eq(getCandidates('MyClass', '.py'), ['test_MyClass.py', 'MyClass_test.py', 'MyClass.test.py', 'MyClass.spec.py', 'TestMyClass.py', 'MyClassTest.py']));
test('TypeScript snake',
  () => eq(getCandidates('my_service', '.ts'), ['test_my_service.ts', 'my_service_test.ts', 'my_service.test.ts', 'my_service.spec.ts', 'TestMyService.ts', 'MyServiceTest.ts']));
test('TypeScript PascalCase',
  () => eq(getCandidates('MyService', '.ts'), ['test_MyService.ts', 'MyService_test.ts', 'MyService.test.ts', 'MyService.spec.ts', 'TestMyService.ts', 'MyServiceTest.ts']));

// --- edge cases ---
console.log('\nedge cases');
test('Testable is NOT a test file (no uppercase after Test)',
  () => eq(getCandidates('Testable', '.py'), ['test_Testable.py', 'Testable_test.py', 'Testable.test.py', 'Testable.spec.py', 'TestTestable.py', 'TestableTest.py']));
test('TestAble IS a test file (uppercase after Test)',
  () => eq(getCandidates('TestAble', '.py'), ['Able.py', 'able.py']));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
