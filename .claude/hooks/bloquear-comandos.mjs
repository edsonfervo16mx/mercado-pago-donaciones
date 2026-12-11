#!/usr/bin/env node
// Hook PreToolUse: se ejecuta ANTES de cada comando de Bash.
// Recibe por stdin un JSON con el comando y responde con su código de salida:
//   0 = adelante
//   2 = bloqueado; Claude recibe el texto de stderr como explicación
// Compara texto, así que es una red contra accidentes, no una barrera de seguridad.
// Ante la duda bloquea: también frena un `echo "rm -rf x"`.
import { readFileSync } from 'node:fs'

function block(reason) {
  console.error(`Bloqueado por .claude/hooks/bloquear-comandos.mjs: ${reason}`)
  process.exit(2)
}

// ¿Incluye la opción corta (-f, o junto a otras: -rf) o alguna de las largas?
function hasFlag(args, letters, longNames = []) {
  return args.some(arg => (/^-[^-]/.test(arg)
    ? [...letters].some(letter => arg.includes(letter))
    : longNames.some(name => arg === name || arg.startsWith(`${name}=`))))
}

function checkRm(args) {
  if (hasFlag(args, 'rR', ['--recursive']) && hasFlag(args, 'f', ['--force'])) {
    block('rm -rf borra sin preguntar. Pide a la persona que lo ejecute ella misma.')
  }
}

function checkGit(args) {
  // Salta las opciones previas al subcomando, como en `git -C carpeta push`
  let start = 0
  while (args[start]?.startsWith('-')) start += ['-C', '-c'].includes(args[start]) ? 2 : 1
  const rest = args.slice(start + 1)

  switch (args[start]) {
    case 'push':
      // En `git push origin +main`, el signo + también fuerza
      if (hasFlag(rest, 'f', ['--force', '--force-with-lease']) || rest.some(arg => /^\+./.test(arg))) {
        block('git push --force puede borrar el trabajo de otras personas.')
      }
      break
    case 'reset':
      if (rest.includes('--hard')) block('git reset --hard descarta los cambios sin guardar.')
      break
    case 'clean':
      if (hasFlag(rest, 'f', ['--force'])) block('git clean -f borra archivos que git no puede recuperar.')
  }
}

let command
try {
  command = JSON.parse(readFileSync(0, 'utf8')).tool_input?.command ?? ''
}
catch {
  block('no se pudo leer la petición.')
}

// Une las líneas cortadas con \ y separa los comandos encadenados: a && b; c | d
for (const part of command.replace(/\\\r?\n/g, ' ').split(/[;&|\n]+/)) {
  const words = part.replace(/["'`(){}$]/g, ' ').trim().split(/\s+/)
  words.forEach((word, i) => {
    const name = word.split('/').pop() // /bin/rm también es rm
    if (name === 'rm') checkRm(words.slice(i + 1))
    if (name === 'git') checkGit(words.slice(i + 1))
  })
}
