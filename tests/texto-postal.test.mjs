import fs from 'node:fs';import assert from 'node:assert/strict';import {test} from 'node:test';import ts from 'typescript';
const m={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync('src/lib/texto-postal.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
const {normalizarSaltosDeLinea:n,separarCuerpoPostal:c}=m.exports;
test('saltos JSON escritos literalmente y firma separada',()=>{assert.equal(n(String.raw`Hola\n\nTexto\nSanta Claus`),'Hola\n\nTexto\nSanta Claus');assert.equal(c(String.raw`Hola\n\nTexto\nSanta Claus`),'Hola\n\nTexto');});
test('doble escape y CRLF escapado',()=>{assert.equal(n(String.raw`Hola\\n\\nTexto`),'Hola\n\nTexto');assert.equal(n(String.raw`Hola\r\nTexto`),'Hola\nTexto');});
test('barras /n/n con separación',()=>{assert.equal(c('Hola /n/n Texto /n/n Santa Claus'),'Hola\n\nTexto');});
test('saltos reales se mantienen e idempotencia',()=>{const s='Hola\n\nTexto\nSanta Claus';assert.equal(n(s),s);assert.equal(n(n(String.raw`Hola\n\nTexto`)),n(String.raw`Hola\n\nTexto`));assert.equal(n('Hola\r\nTexto'),'Hola\nTexto');});
test('no descompone rutas ni URLs',()=>{for(const s of [String.raw`C:\new\notas.txt`,'https://example.com/n/n','/n/nombre','/n/n/archivo',String.raw`Hola C:\new\notas.txt y fin`])assert.equal(n(s),s);});
test('no interpreta otros escapes ni convierte texto en HTML',()=>{const s=String.raw`\t <script>alert(1)</script> \u0041`;assert.equal(n(s),s);});
