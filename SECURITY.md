# Security policy

## Supported versions

The latest published version receives fixes.

## Reporting a vulnerability

Please report security issues privately through
[GitHub security advisories](https://github.com/kwy404/escapecat/security/advisories/new)
instead of a public issue. You should get an answer within a week.

escapecat builds pattern text from untrusted strings, so any input whose
escaped form does not match itself literally (or changes the meaning of the
surrounding pattern) is treated as a security bug.
