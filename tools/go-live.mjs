/** npm run go-live: check the build, commit, push. GitHub then rebuilds the site. */
import { execFileSync } from 'node:child_process'

const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' })
const ask = (cmd, ...args) => {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

if (!ask('git', 'remote', 'get-url', 'origin')) {
  console.error('This folder is not connected to GitHub yet.')
  process.exit(1)
}
// Sign commits as Andrei, with GitHub's no-reply address, whatever this computer is set to.
run('git', 'config', '--local', 'user.name', 'Andrei')
run('git', 'config', '--local', 'user.email', '100682903+drewge23@users.noreply.github.com')

run('npm', 'test')
run('npm', 'run', 'build')
run('git', 'add', '-A')
const files = ask('git', 'diff', '--cached', '--name-only').split('\n')
if (files.some((f) => /(^|\/)private(\/|\.json)|(^|\/)\.env/.test(f))) {
  console.error('Stopped: a private file was about to be published.')
  process.exit(1)
}
if (files[0]) run('git', 'commit', '-m', process.argv[2] ?? 'Update site')
else console.log('No new changes to commit.')
run('git', 'push', '-u', 'origin', 'HEAD')
console.log('\nSent. The site updates in a minute or two.')
