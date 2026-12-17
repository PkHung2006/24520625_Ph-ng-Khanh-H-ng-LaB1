import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(clientRoot, '..');

test('useRealtimeRoom enforces leak-free WebSocket contract (strict deps + full teardown)', () => {
  const hookCode = fs.readFileSync(
    path.join(clientRoot, 'src', 'hooks', 'useRealtimeRoom.js'),
    'utf8'
  );

  const codeWithoutComments = hookCode.replace(/\/\/.*$/gm, '');

  // Dependency array must be [roomId, dispatch] and NEVER include messages
  assert.match(codeWithoutComments, /\[\s*roomId\s*,\s*dispatch\s*\]/);
  assert.doesNotMatch(codeWithoutComments, /\[\s*[^\]]*\bmessages\b[^\]]*\]/);

  // Mandatory teardown calls
  assert.match(hookCode, /channel\.unbind_all\(\)/);
  assert.match(hookCode, /pusher\.unsubscribe\(/);
  assert.match(hookCode, /pusher\.disconnect\(\)/);

  // Must use VITE_PUSHER_KEY env var (zero hardcoded secrets)
  assert.match(hookCode, /import\.meta\.env\.VITE_PUSHER_KEY/);
});

test('firebase.js uses Firebase v10+ Modular SDK (zero deprecated v8 namespace calls)', () => {
  const firebaseCode = fs.readFileSync(
    path.join(clientRoot, 'src', 'lib', 'firebase.js'),
    'utf8'
  );

  assert.match(firebaseCode, /from ['"]firebase\/app['"]/);
  assert.match(firebaseCode, /from ['"]firebase\/auth['"]/);
  assert.match(firebaseCode, /initializeApp\(/);
  assert.match(firebaseCode, /getAuth\(/);
  assert.doesNotMatch(firebaseCode, /firebase\.initializeApp/);
  assert.doesNotMatch(firebaseCode, /firebase\.auth\(\)/);
});

test('ChatWorkspace.css satisfies @container 600px drawer & WCAG 2.2 AA touch targets + contrast', () => {
  const css = fs.readFileSync(
    path.join(clientRoot, 'src', 'styles', 'ChatWorkspace.css'),
    'utf8'
  );

  assert.match(css, /container-type:\s*inline-size/i);
  assert.match(css, /container-name:\s*chatworkspace/i);
  assert.match(css, /@container\s+chatworkspace\s*\(\s*max-width:\s*600px\s*\)/i);
  assert.match(css, /\.chat-drawer\[aria-expanded=['"]true['"]\]/);
  assert.match(css, /min-height:\s*44px/i);
  assert.match(css, /min-width:\s*44px/i);
  assert.match(css, /#161f30/i);
  assert.match(css, /#f8fafc/i);
});

test('ChatWorkspace.jsx enforces AbortController, aria-live="polite", and stable _id keys', () => {
  const jsx = fs.readFileSync(
    path.join(clientRoot, 'src', 'components', 'ChatWorkspace.jsx'),
    'utf8'
  );

  assert.match(jsx, /new AbortController\(\)/);
  assert.match(jsx, /controller\.abort\(\)/);
  assert.match(jsx, /aria-live="polite"/);
  assert.match(jsx, /key=\{msg\._id\}/);
  assert.match(jsx, /Authorization:\s*`Bearer \$\{token\}`/);
});

test('Zero-secret guardrail: .gitignore protects .env files and .env.example exists', () => {
  const gitignore = fs.readFileSync(path.join(repoRoot, '.gitignore'), 'utf8');
  assert.match(gitignore, /^client\/\.env$/m);
  assert.match(gitignore, /^server\/\.env$/m);
  assert.match(gitignore, /^\.env$/m);
  assert.equal(fs.existsSync(path.join(repoRoot, '.env.example')), true);
  assert.equal(fs.existsSync(path.join(repoRoot, 'AI_FAILURE_AUDIT.md')), true);
});
