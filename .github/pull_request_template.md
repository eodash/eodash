## Description

<!-- What does this PR change, and why? -->

## Checklist

- [ ] I have performed a self review on my code
- [ ] I added a test related to this feature/fix
- [ ] I ran `npm run format` and `npm run check` pass
- [ ] Docs under `docs/` are updated for any public API, config, or behavior change
- [ ] New store `states` / `actions` / `stac` have JSDoc. [Eodash Store](https://eodash.github.io/eodash/eodash-store) reference is generated from it
- [ ] New widget props are typed properly and they appear typed in the API reference
- [ ] New user-initiated interactions emit standardized activity events (`eox:activity` via `useEodashActivity`) where applicable
