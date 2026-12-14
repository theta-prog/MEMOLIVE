// Bridge the glob 7 callback API for legacy callers until they support promises.
const modern = require('glob');
function glob(pattern, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  if (options?.sync) return modern.globSync(pattern, options);
  const result = modern.glob(pattern, options);
  if (!callback) return result;
  result.then(files => callback(null, files), callback);
}
module.exports = Object.assign(glob, modern, { glob, sync: modern.globSync });
