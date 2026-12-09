# Security policy

## Supported versions

Only the latest release on the `main` branch receives fixes.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report it privately on GitHub: open the repository's **Security tab → Report a vulnerability**. Include what you found, how to reproduce it and the impact you expect. You will get an answer there; please allow a reasonable time for a fix before disclosing it publicly.

## Scope

Examples of what counts as a vulnerability here:

- An input that crashes a function, makes it hang or takes excessive CPU (for example, catastrophic regular-expression backtracking).
- `mask()` revealing more than it should.
- The library, CLI or demo sending data anywhere.

A document that is accepted or rejected wrongly is a validation bug, not a vulnerability: please open a "Wrong validation" issue with a source. Never include a real person's document number in any report.
