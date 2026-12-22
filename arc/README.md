# ARC release files

Copied unedited from [cartoticus/arc](https://github.com/cartoticus/arc). `RELEASE.json` names the version and holds every file's SHA-256; `verification/verify-arc-release.mjs` fails if a file here differs. Never edit these files in AEGIS: change ARC, then copy the new release over them.

The app loads `engine/arc-core.mjs`. It runs its own inline copy of the FSRS-6 code, because glossary cards need it even when ARC fails to load; the same check requires that copy to match `engine/arc-fsrs6.mjs`. The rest is used by the tests.
