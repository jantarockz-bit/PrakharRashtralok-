const AdmZip = require('adm-zip');
const zip = new AdmZip();
zip.addLocalFolder("dist");
zip.writeZip("dist_final_app.zip");
console.log('Zip created via AdmZip');
