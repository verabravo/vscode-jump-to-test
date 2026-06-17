function getCandidates(basename, ext) {
  if (basename.startsWith('test_')) {
    return [`${basename.slice(5)}${ext}`];
  }
  if (basename.endsWith('_test')) {
    return [`${basename.slice(0, -5)}${ext}`];
  }
  if (/^Test[A-Z]/.test(basename)) {
    const src = basename.slice(4);
    return [`${src}${ext}`, `${toSnake(src)}${ext}`];
  }
  if (/^[A-Z].*Test$/.test(basename)) {
    const src = basename.slice(0, -4);
    return [`${src}${ext}`, `${toSnake(src)}${ext}`];
  }
  if (basename.endsWith('.test') || basename.endsWith('.spec')) {
    return [`${basename.slice(0, basename.lastIndexOf('.'))}${ext}`];
  }

  // Source file — try all conventions in order
  const candidates = [
    `test_${basename}${ext}`,
    `${basename}_test${ext}`,
    `${basename}.test${ext}`,
    `${basename}.spec${ext}`,
  ];
  if (/^[a-z]/.test(basename)) {
    const pascal = toPascal(basename);
    candidates.push(`Test${pascal}${ext}`, `${pascal}Test${ext}`);
  } else if (/^[A-Z]/.test(basename)) {
    candidates.push(`Test${basename}${ext}`, `${basename}Test${ext}`);
  }
  return candidates;
}

function toPascal(snake) {
  return snake.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
}

function toSnake(pascal) {
  return pascal
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z\d])([A-Z])/g, '$1_$2')
    .toLowerCase();
}

module.exports = { getCandidates, toPascal, toSnake };
