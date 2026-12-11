---
name: documentar-modulo
description: Genera o actualiza la documentación de un módulo en docs/modulos. Úsala cuando pidan documentar una parte del código.
argument-hint: "<archivo o carpeta>"
---

# Documentar un módulo

Módulo: $ARGUMENTS

1. Si no se indicó un módulo, pregunta cuál.
2. Lee su código, quién lo usa y sus pruebas.
3. Si existe `docs/modulos/<nombre>.md`, actualiza solo lo que cambió. Si no, créalo.
4. Usa estas secciones y omite las que no apliquen:
   - **Qué hace:** una o dos frases
   - **Archivos:** tabla con archivo y función
   - **Cómo funciona:** el recorrido paso a paso
   - **Errores:** códigos de respuesta y cuándo ocurren
   - **Cuidados:** reglas que no se deben romper
   - **Cómo probarlo:** comandos que existan en el proyecto

Escribe en español para alguien nuevo en el proyecto. Documenta lo que el código hace hoy y enlaza el README en lugar de repetirlo. No modifiques código. Si el código y el README se contradicen, avísale al usuario.
