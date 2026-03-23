// Copyright 2019 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import { execFileSync, execSync } from 'node:child_process';

import fsExtra from 'fs-extra';

import type { CustomWindowsSignTaskConfiguration } from 'electron-builder';

const { realpath } = fsExtra;

export async function sign(
  configuration: CustomWindowsSignTaskConfiguration
): Promise<void> {
  // In CI, we remove certificate information from package.json to disable signing
  if (
    !configuration.options.signtoolOptions ||
    !configuration.options.signtoolOptions.certificateSha1
  ) {
    return;
  }

  const target = await realpath(configuration.path);

  const certSha1 = process.env.SIGN_CERT_SHA1;
  const pfxFile = process.env.SIGN_PFX_FILE;
  const pfxPassword = process.env.SIGN_PFX_PASSWORD;
  const timestampUrl = process.env.SIGN_TIMESTAMP_URL || 'http://timestamp.digicert.com';
  const digestAlg = process.env.SIGN_DIGEST_ALG || 'sha256';
  const signtoolPath = process.env.SIGNTOOL_PATH || 'signtool.exe';

  if (certSha1 || pfxFile) {
    const args = ['sign', '/fd', digestAlg, '/td', digestAlg, '/tr', timestampUrl];

    if (certSha1) {
      args.push('/sha1', certSha1);
    } else if (pfxFile) {
      args.push('/f', pfxFile);
      if (pfxPassword) {
        args.push('/p', pfxPassword);
      }
    }

    args.push(target);
    execFileSync(signtoolPath, args, {
      stdio: 'inherit',
    });
    return;
  }

  const scriptPath = process.env.SIGN_WINDOWS_SCRIPT;
  if (!scriptPath) {
    throw new Error(
      'set SIGN_CERT_SHA1 or SIGN_PFX_FILE, or provide SIGN_WINDOWS_SCRIPT for custom signing'
    );
  }

  // The script will update the file in-place
  const returnCode = execSync(`bash "${scriptPath}" "${target}"`, {
    stdio: [null, process.stdout, process.stderr],
  });

  if (returnCode) {
    throw new Error(`sign-windows: Script returned code ${returnCode}`);
  }
}
