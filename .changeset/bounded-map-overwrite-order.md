---
"@nanocollective/nanocoder": patch
---

Move a BoundedMap key to the newest position when its value is overwritten, so eviction follows the latest write. Closes #1143.
