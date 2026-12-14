const fs = require('node:fs');
const path = require('node:path');

// image-size 2 accepts bytes instead of filesystem paths. Adapt Metro's legacy call.
const assetsFile = path.join(path.dirname(require.resolve('metro/package.json')), 'src/Assets.js');
const assets = fs.readFileSync(assetsFile, 'utf8');
const oldCall = 'const dimensions = isImage ? (0, _imageSize.default)(isImageInput) : null;';
const newCall = 'const dimensions = isImage ? (0, _imageSize.default)(typeof isImageInput === "string" ? _fs.default.readFileSync(isImageInput) : isImageInput) : null;';
if (assets.includes(oldCall)) {
  fs.writeFileSync(assetsFile, assets.replace(oldCall, newCall));
  console.log('Adapted Metro asset reads for patched image-size 2.');
} else if (!assets.includes(newCall)) {
  throw new Error('Review Metro image-size compatibility before proceeding.');
}

// Legacy glob 7 consumers expect a callable module. Keep modern users unchanged.
for (const name of ['@jest/reporters', '@react-native/codegen', 'jest-config',
  'jest-runtime', 'react-native', 'rimraf', 'test-exclude']) {
  const dir = path.join(__dirname, '..', 'node_modules', name);
  if (!fs.existsSync(path.join(dir, 'package.json'))) continue;
  const range = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).dependencies?.glob;
  if (!range?.startsWith('^7.')) continue;
  const target = path.join(dir, 'node_modules', 'glob');
  const bridge = path.relative(target, path.join(__dirname, 'glob-compat.cjs')).split(path.sep).join('/');
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, 'index.js'), 'module.exports = require(' + JSON.stringify(bridge) + ');\n');
}
