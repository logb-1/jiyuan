// Build a portable editor with no dependencies. Run with Node.js 22 or later.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const scripts = [];
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace(/<script defer src="([^"]+)"><\/script>/g, (_, file) => {
    const code = read(file);
    if (/<\/script/i.test(code)) throw Error('Unescaped closing script tag in ' + file);
    scripts.push('<script>' + code + '</script>');
    return '';
  })
  .replace('</body>', () => scripts.join('\n') + '</body>');

if (!scripts.length || /<script[^>]*\ssrc=|<link[^>]*stylesheet/.test(html)) {
  throw Error('Check the script and stylesheet tags in index.html.');
}
fs.mkdirSync(path.join(root, 'dist'), {recursive: true});
fs.writeFileSync(path.join(root, 'dist', 'jiyuan.html'), html);
console.log('Built dist/jiyuan.html');

