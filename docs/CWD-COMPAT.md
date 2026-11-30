# cwd template compatibility fix

This fix shipped in Purge Community `1.2.0`; the original local compatibility package was `1.1.71-compat.cwd.1`. This release only fixes the missing-variable error in prompt rendering; it does not extend or re-apply host patches.

Related upstream issue #114 and PR #115 (the original upstream repository is no longer reachable, so the numbers are kept as a historical record only). The local DSH 0.2.1-rc.1 also registers only provider/model, so injecting `Your working directory is {{cwd}}.` errors out before the request is sent.

- The config template leaves personaSuffix empty so the config layer does not require a variable that does not exist.
- At runtime, the dynamic suffix or the static fallback is chosen depending on whether cwd exists in assembled.variables and is not undefined.
- User prompt files are not modified, non-default custom suffixes are not overwritten, and the host assembly is not changed in place; repeated handling is idempotent.
- The model interface, the rest of the identity/rule handling, existing settings and standalone UI plugins are left untouched.

Run the regression test against the real system-prompt module of the target DSH:

```sh
node test/cwd-compat.mjs /absolute/path/to/dsh-system-prompt/lib/index.js
```

The test covers a missing variable, undefined, a valid path and an empty string; each of those is then combined with a missing suffix, the old cwd suffix and a custom suffix, for 12 scenarios in total. Passing the rendering test does not mean every Purge patch is verified compatible with the new DSH version; native conversation acceptance still has to be checked separately after reloading the plugin.
