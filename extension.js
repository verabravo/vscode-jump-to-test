const vscode = require('vscode');
const path = require('path');
const { getCandidates } = require('./candidates');

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('extension.jumpToTest', jumpToTest)
  );
}

async function jumpToTest() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;

  const filePath = editor.document.uri.fsPath;
  const ext = path.extname(filePath);
  const basename = path.basename(filePath, ext);

  for (const name of getCandidates(basename, ext)) {
    const [file] = await vscode.workspace.findFiles(`**/${name}`, '{**/node_modules/**,**/.git/**}', 1);
    if (file) {
      await vscode.commands.executeCommand('vscode.open', file);
      return;
    }
  }
}

exports.activate = activate;
exports.deactivate = () => {};
