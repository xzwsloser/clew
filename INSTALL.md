# Install Clew for a DeepSeek Harness user

This guide is for a coding agent with terminal access to the computer running DSH Web. Respond in the user's language. Install only Clew in the active user's `web` profile. Preserve the existing environment, including any `DSH_HOME` override. Do not import projects, configure a provider, request API keys or publish a package.

## 1. Check the environment

Run these checks separately. The examples use a POSIX shell.

```sh
node --version
pnpm --version
git --version
rg --version
dsh --version
dsh plugin --profile web list @clew/dsh-plugin --depth 0
```

Use Node.js 24+, pnpm 12.15.0 (pinned by the workspace), Git and [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). Tested with DSH Web 0.2.1-rc.5. Ripgrep enables full-text search. Report reduced search support if it is missing. No LSP or GPU is needed. If a required command is missing, use an existing compatible toolchain or report the exact missing prerequisite. Avoid changing global package versions or using sudo.

The DSH plugin command can initialize the web profile. If Clew is already installed, verify it first. Reuse a working installation unless the user asked for an update. Do not overwrite a different installation or edit profile files by hand.

## 2. Choose a permanent checkout

Use the user's chosen path or an existing trusted Clew checkout. Otherwise use the following default outside any project being studied. DSH links the plugin to this directory, so keep it after installation.

```sh
CLEW_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/clew"
git clone --depth 1 --branch main https://github.com/xzwsloser/clew.git "$CLEW_DIR"
cd "$CLEW_DIR"
git rev-parse HEAD
```

If the directory exists, check its origin and `git status --short --branch` before use. Skip cloning for an existing clean checkout of xzwsloser/clew. Leave unrelated directories and dirty checkouts intact. Use a fresh permanent directory if needed. Do not discard changes or change the user's branch. Only run build commands in the trusted Clew source tree.

## 3. Build and register

Stop on any failure. Use the repository lockfile. Only register after the build succeeds.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
dsh plugin --profile web add "$PWD/packages/plugin"
dsh plugin --profile web list @clew/dsh-plugin --depth 0
```

Check that the profile lists `@clew/dsh-plugin` at the expected path. The four files `index.js`, `client.js`, `parser-worker.js` and `elk-worker.js` should exist in `packages/plugin/lib`. For a checkout already linked to this profile, rebuilding is enough. Do not install an unverified registry package with a similar name.

## 4. Verify and hand off

When the Web profile is idle, run this from the Clew root.

```sh
node docs/validation/verify-install.mjs
```

This starts a temporary DSH Web process on a random loopback port, checks the authenticated plugin health endpoint, and stops that process. The check increments a health counter. It does not invoke a model. Never print the process URL, headers, credentials, or environment. If another Web session is active, leave it running. Check the Clew sidebar in that session if available or report that a restart and runtime verification are pending.

pnpm may warn about the Cordis peer dependency for a local link. Use the runtime check to determine whether DSH loaded Clew. Do not install a second copy of the host framework to suppress a warning.

On failure, distinguish dependency, build, profile registration and runtime errors. Report only sanitized diagnostics. Check the operating user, DSH profile and linked directory. Do not remove existing plugins or reset the profile.

Return the checkout path, commit, profile, verification result and any remaining limitations. Tell the user to start or restart DSH Web in their own terminal with the command below, open the local link there, then choose **Clew → Import Repo → Atlas**. The user should keep that link private.

```sh
dsh web --host 127.0.0.1 --port 18765
```

## Later maintenance

Only update on request. In a clean linked checkout on main, verify the remote, run `git pull --ff-only origin main`, repeat the install and build commands, then verify after restarting Web. If the user requests removal, run `dsh plugin --profile web remove @clew/dsh-plugin` and confirm with the list command. Leave the checkout, notes and profile data intact.
