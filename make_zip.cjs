const fs = require('fs');
const archiver = require('archiver');

const output = fs.createWriteStream('dist_final_app.zip');
// archiver can be a function or have a create method depending on version
const createArchive = typeof archiver === 'function' ? archiver : archiver.create;
const archive = createArchive('zip', {
  zlib: { level: 9 }
});

output.on('close', function() {
  console.log(archive.pointer() + ' total bytes');
  console.log('archiver has been finalized and the output file descriptor has closed.');
});

archive.on('error', function(err) {
  throw err;
});

archive.pipe(output);
archive.directory('dist/', false);
archive.finalize();
