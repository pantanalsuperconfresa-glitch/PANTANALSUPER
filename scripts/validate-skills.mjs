// Valida a estrutura das skills em .claude/skills (padrão SKILL.md).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = '.claude/skills'
const errors = []
const names = new Map()
for (const dir of readdirSync(root)) {
  const path = join(root, dir)
  if (!statSync(path).isDirectory()) continue
  const file = join(path, 'SKILL.md')
  if (!existsSync(file)) { errors.push(`${dir}: SKILL.md ausente`); continue }
  const src = readFileSync(file, 'utf8')
  const fm = src.match(/^---\n([\s\S]*?)\n---/)
  if (!fm) { errors.push(`${dir}: frontmatter ausente`); continue }
  const name = fm[1].match(/^name:\s*["']?([^"'\n]+)["']?\s*$/m)?.[1]?.trim()
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim()
  if (!name) errors.push(`${dir}: name ausente`)
  else {
    if (!/^[a-z0-9-]{1,64}$/.test(name)) errors.push(`${dir}: name inválido "${name}"`)
    if (name !== dir) errors.push(`${dir}: name "${name}" difere da pasta`)
    if (names.has(name)) errors.push(`${dir}: name duplicado com ${names.get(name)}`)
    names.set(name, dir)
  }
  if (!desc) errors.push(`${dir}: description ausente`)
  else if (desc.length > 1024) errors.push(`${dir}: description > 1024 caracteres (${desc.length})`)
  console.log(`✔ ${dir}`)
}
if (errors.length) { console.error('\nProblemas:\n' + errors.join('\n')); process.exit(1) }
console.log(`\n${names.size} skills válidas.`)
