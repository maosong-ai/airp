/** Minimal vscode stub so unit tests can call host l10n helpers. */
export const l10n = {
  t: (message: string, ...args: Array<string | number | boolean>): string => {
    let next = message;
    for (const [index, arg] of args.entries()) {
      next = next.replace(`{${index}}`, String(arg));
    }
    return next;
  },
};
