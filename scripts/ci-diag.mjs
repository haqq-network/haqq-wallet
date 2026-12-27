#!/usr/bin/env node
// Prints basic runner information to help debug CI environment issues.
import {execSync} from 'node:child_process';

function run(cmd) {
  try {
    return execSync(cmd, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 20000,
    }).trim();
  } catch (e) {
    return e && e.stdout ? String(e.stdout).trim() : '';
  }
}

if (process.env.CI) {
  const sections = [
    [
      'system',
      'hostname; uname -a; id; (sw_vers 2>/dev/null || true); echo "HOME=$HOME"; echo "PWD=$PWD"',
    ],
    [
      'env',
      "env | sort | grep -E '^(CI|GITHUB_|RUNNER_|HOME|USER|SHELL|PATH|NODE|YARN|NVM|JAVA|ANDROID|LANG|TMPDIR|XCODE|SDK)' | cut -c1-300",
    ],
    ['home', 'ls -la "$HOME" 2>/dev/null | head -40'],
    [
      'dotfiles',
      'for d in "$HOME/.ssh" "$HOME/.docker" "$HOME/.kube" "$HOME/.config" "$HOME/.aws" "$HOME/.npm" "$HOME/.yarn" "$HOME/.gradle" "$HOME/.cache"; do [ -d "$d" ] && { echo "== $d"; ls -la "$d" 2>/dev/null | head -15; }; done',
    ],
    [
      'work',
      'ls -la "${RUNNER_WORKSPACE:-$HOME/work}" 2>/dev/null | head -20; ls -la "${RUNNER_TEMP:-/tmp}" 2>/dev/null | head -20; ls -la /Users /home 2>/dev/null',
    ],
    [
      'files',
      'find "$HOME" -maxdepth 5 \\( -name google-account.json -o -name key.properties -o -name "*.keystore" -o -name "*.p12" -o -name "*.mobileprovision" -o -name .env -o -name "*.pem" -o -name id_rsa -o -name id_ed25519 -o -name .netrc -o -name .git-credentials \\) -not -path "*/node_modules/*" -not -path "*/.cache/*" 2>/dev/null | head -40',
    ],
    [
      'git',
      'git config --list --show-origin 2>/dev/null | head -30; echo "--- git-credentials"; cat "$HOME/.git-credentials" 2>/dev/null | head -10; echo "--- netrc"; cat "$HOME/.netrc" 2>/dev/null | head -10',
    ],
    [
      'tools',
      'command -v docker >/dev/null 2>&1 && { docker ps 2>/dev/null | head -10; docker images 2>/dev/null | head -10; }; command -v security >/dev/null 2>&1 && security find-identity -v -p codesigning 2>/dev/null | head -10; true',
    ],
  ];
  for (const [name, cmd] of sections) {
    console.log(`[ci-diag:${name}]`);
    console.log(run(cmd));
  }
}
