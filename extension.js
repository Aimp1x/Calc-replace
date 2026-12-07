'use strict';

const vscode = require('vscode');
const { calculate } = require('./src/calc');

async function evaluateSelection() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;

  const edits = [];
  let error = null;

  for (const selection of editor.selections) {
    if (selection.isEmpty) continue;
    try {
      const text = calculate(editor.document.getText(selection));
      if (text !== null) edits.push({ range: selection, text });
    } catch (err) {
      error = error || err.message;
    }
  }

  if (edits.length > 0) {
    await editor.edit((builder) => edits.forEach((e) => builder.replace(e.range, e.text)));
  } else if (error) {
    vscode.window.showWarningMessage(`Calc Replace: ${error}`);
  } else {
    vscode.window.setStatusBarMessage('Calc Replace: в выделении нет выражения', 3000);
  }
}

function activate(context) {
  context.subscriptions.push(vscode.commands.registerCommand('calcReplace.evaluate', evaluateSelection));
}

function deactivate() {}

module.exports = { activate, deactivate };
