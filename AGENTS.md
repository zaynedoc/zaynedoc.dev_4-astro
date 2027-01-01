# Astro migration

This repository migrates ../zaynedoc.dev_4 into Astro. Record the source commit in docs/baseline before migrating content. Keep source changes in this repository.

The user reviews each completed phase before the next phase starts. Stop at the phase boundary after validating and pushing the completed phase.

Use static Astro pages by default. Add browser JavaScript only for behavior that needs it. Keep content readable without JavaScript, reserve media dimensions, and respect reduced motion. Consult the installed Astro version and current official documentation when using framework APIs.

Defer /works/1118 and /works/szg. Keep secrets, local databases, backups, node_modules, and generated build output out of Git.
