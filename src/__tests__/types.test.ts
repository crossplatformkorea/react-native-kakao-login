import {join} from 'node:path';
import ts from 'typescript';

it('compiles in strict mode the way an app uses it', () => {
  const program = ts.createProgram([join(__dirname, 'typeUsage.ts')], {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
  });
  const problems = ts
    .getPreEmitDiagnostics(program)
    .map(({messageText}) => ts.flattenDiagnosticMessageText(messageText, ' '));

  expect(problems).toEqual([]);
}, 60_000);
