// Cloudflare builds only the verified public files. The private preview never enters dist.
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const stage = await mkdtemp(join(tmpdir(), 'klyx-release-'))
const run = (...args) => execFileSync(process.execPath, args, { stdio: 'inherit' })
try {
  run('scripts/field-candidate.mjs', stage)
  const [name] = await readdir(stage)
  const candidate = join(stage, name)
  run('scripts/verify-candidate.mjs', candidate)
  await rm('dist', { recursive: true, force: true })
  await cp(candidate, 'dist', { recursive: true })
} finally {
  await rm(stage, { recursive: true, force: true })
}
