const { HUGO_UNAVAILABLE } = require('./hugo');

const INSTALL_URL = 'https://gohugo.io/installation/';

// One notification shape for every Hugo failure. The full text also goes to
// Output, because long stderr is cut short in a notification.
function reportHugoError(vscode, error, { outputChannel, severity = 'error' } = {}) {
  const message = `Hugo Desk: ${error?.message || error}`;
  outputChannel?.appendLine(message);
  const actions = error?.code === HUGO_UNAVAILABLE
    ? ['Install Hugo', 'Set Hugo Path']
    : outputChannel ? ['Show Output'] : [];
  const show = severity === 'warning' ? 'showWarningMessage' : 'showErrorMessage';
  // Show synchronously, as the callers did before; only the button runs later.
  return Promise.resolve(vscode.window[show](message, ...actions)).then((choice) => {
    if (choice === 'Install Hugo') return vscode.env.openExternal(vscode.Uri.parse(INSTALL_URL));
    if (choice === 'Set Hugo Path') {
      return vscode.commands.executeCommand('workbench.action.openSettings', 'blogExplorer.hugoPath');
    }
    if (choice === 'Show Output') outputChannel.show(true);
    return undefined;
  });
}

module.exports = { reportHugoError, INSTALL_URL };
