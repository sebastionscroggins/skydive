// Exports the web app, then packs it into one self-contained file: dist/page/index.html.
// The page works at any address, including inside a sandboxed frame.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const web = 'dist/web';
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--clear', '--output-dir', web], { stdio: 'inherit' });

const html = readFileSync(join(web, 'index.html'), 'utf8');
const types = { '.ttf': 'font/ttf', '.png': 'image/png' };
const assets = readdirSync(join(web, 'assets'), { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && types[extname(f.name)])
  .map((f) => join(f.parentPath, f.name));

const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(([, src]) => {
  let js = readFileSync(join(web, src), 'utf8');
  for (const file of assets) {
    const data = `data:${types[extname(file)]};base64,${readFileSync(file, 'base64')}`;
    js = js.replaceAll(`"/${relative(web, file)}"`, () => JSON.stringify(data));
  }
  // The router reads this stand-in address instead of the host page's real one.
  return js.replaceAll('window.location', 'window.__appLocation').replaceAll('</script', '<\\/script');
});
if (!scripts.length) throw new Error('No scripts found in the export');

// Keeps the app's address in memory while still using real history entries for back and forward.
const addressShim = `{
  const loc = new URL('https://skydive.invalid/');
  loc.assign = loc.replace = (u) => { loc.href = new URL(u, loc.href).href; };
  loc.reload = () => location.reload();
  window.__appLocation = loc;
  for (const name of ['pushState', 'replaceState']) {
    const original = history[name].bind(history);
    history[name] = (state, title, url) => {
      if (url != null) loc.href = new URL(url, loc.href).href;
      original({ ...state, __appUrl: loc.href }, '');
    };
  }
  addEventListener('popstate', (e) => { if (e.state?.__appUrl) loc.href = e.state.__appUrl; });
}`;

const reset = /<style id="expo-reset">[\s\S]*?<\/style>/.exec(html)[0];
const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Skydive Bank demo</title>
<meta name="claude:search" content="A pretend mobile banking app with made-up accounts and money. Tap any four digits to open it, then view balances, search transactions, move pretend money, freeze a virtual card and see spending by category. Navy, pale sky and orange phone-style screens. Also known as a fake bank app or banking app demo.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="apple-mobile-web-app-title" content="Skydive Bank">
${reset}
</head>
<body>
<noscript>Turn on JavaScript to use this demo.</noscript>
<div id="root"></div>
<script>${addressShim}</script>
${scripts.map((js) => `<script>${js}</script>`).join('\n')}
</body>
</html>
`;
mkdirSync('dist/page', { recursive: true });
writeFileSync('dist/page/index.html', page);
console.log(`dist/page/index.html (${(page.length / 1e6).toFixed(1)} MB)`);
