#!/usr/bin/env node
// Hook PostToolUse: se ejecuta DESPUÉS de que Claude edita o crea un archivo.
//   1. Si el proyecto tiene Prettier, da formato al archivo (hoy no está instalado).
//   2. Si no, ejecuta las pruebas relacionadas con el archivo.
// Códigos de salida:
//   0 = todo bien
//   2 = algo falló; Claude recibe el texto de stderr y puede corregirlo. La edición ya está hecha.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { isAbsolute, join, relative, sep } from 'node:path'

const input = JSON.parse(readFileSync(0, 'utf8'))
const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd
const file = input.tool_input?.file_path
if (!file || !existsSync(file)) process.exit(0)

// Ignora los archivos de fuera del proyecto
const path = relative(root, file)
if (path.startsWith('..') || isAbsolute(path)) process.exit(0)

function run(script, args, success) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } })
  if (result.status !== 0) {
    console.error(`Después de editar ${path}:\n${result.stdout ?? ''}${result.stderr ?? ''}`)
    process.exit(2)
  }
  // systemMessage se le muestra a la persona
  console.log(JSON.stringify({ systemMessage: success }))
}

const prettier = join(root, 'node_modules/prettier/bin/prettier.cjs')
const vitest = join(root, 'node_modules/vitest/vitest.mjs')
// Las carpetas cuya lógica tiene pruebas
const isTestable = /\.ts$/.test(path) && ['server', 'shared', 'tests'].includes(path.split(sep)[0])

if (existsSync(prettier)) {
  run(prettier, ['--write', '--ignore-unknown', file], `Formato aplicado a ${path}`)
}
else if (isTestable && existsSync(vitest)) {
  run(vitest, ['related', file, '--run', '--passWithNoTests'], `Pruebas relacionadas con ${path}: ninguna falló`)
}
