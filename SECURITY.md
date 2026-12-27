# Security

Secure Vault has not been independently audited.

## Report a vulnerability

Please do not open a public issue. Use **Security > Report a vulnerability** on this repository, and include the steps to reproduce it and the browser you used.

## What it does not protect against

- Malware, or a browser extension that can read pages, on the device where the vault is unlocked.
- A weak master password: someone with a copy of the browser's storage can guess offline.
- Losing both the master password and the recovery phrase. Nobody can open the vault after that.
- Clearing the browser's site data, which deletes the vault. Export a backup first.
