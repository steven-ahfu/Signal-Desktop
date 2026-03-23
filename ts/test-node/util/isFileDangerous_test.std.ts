// Copyright 2018 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import { assert } from 'chai';

import {
  isFileDangerous,
  setShouldBlockDangerousFileTransfers,
} from '../../util/isFileDangerous.std.ts';

describe('isFileDangerous', () => {
  afterEach(() => {
    setShouldBlockDangerousFileTransfers(undefined);
  });

  it('returns false for images', () => {
    assert.strictEqual(isFileDangerous('dog.gif'), false);
    assert.strictEqual(isFileDangerous('cat.jpg'), false);
  });

  it('returns false for documents', () => {
    assert.strictEqual(isFileDangerous('resume.docx'), false);
    assert.strictEqual(isFileDangerous('price_list.pdf'), false);
  });

  it('returns true for executable files by default', () => {
    assert.strictEqual(isFileDangerous('run.exe'), true);
    assert.strictEqual(isFileDangerous('install.pif'), true);
  });

  it('returns true for Microsoft settings files by default', () => {
    assert.strictEqual(isFileDangerous('downl.SettingContent-ms'), true);
  });

  it('returns true for APK files by default', () => {
    assert.strictEqual(isFileDangerous('signal.apk'), true);
  });

  it('returns false for non-dangerous files that end in "."', () => {
    assert.strictEqual(isFileDangerous('dog.png.'), false);
    assert.strictEqual(isFileDangerous('resume.docx.'), false);
  });

  it('returns true for executable files that end in "." by default', () => {
    assert.strictEqual(isFileDangerous('run.exe.'), true);
    assert.strictEqual(isFileDangerous('install.pif.'), true);
  });

  it('returns false for non-dangerous files that end in whitespace', () => {
    assert.strictEqual(isFileDangerous('dog.png '), false);
    assert.strictEqual(isFileDangerous('resume.docx   '), false);
    assert.strictEqual(isFileDangerous('resume.docx\t\n '), false);
    assert.strictEqual(isFileDangerous('resume.docx\t\n\n\n '), false);
  });

  it('returns true for executable files that end in whitespace by default', () => {
    assert.strictEqual(isFileDangerous('run.exe '), true);
    assert.strictEqual(isFileDangerous('install.pif   '), true);
    assert.strictEqual(isFileDangerous('install.pif\t\n '), true);
    assert.strictEqual(isFileDangerous('install.pif\t\n\n\n '), true);
  });

  it('returns true for dangerous files that end in combination of . and whitespace', () => {
    assert.strictEqual(isFileDangerous('run.exe .  .    .... '), true);
    assert.strictEqual(isFileDangerous('install.pif   .'), true);
    assert.strictEqual(isFileDangerous('install.pif\t.\n . '), true);
    assert.strictEqual(isFileDangerous('install.pif\t\n.\n\n  ..  .'), true);
  });

  it('returns false for empty filename', () => {
    assert.strictEqual(isFileDangerous(''), false);
  });

  it('returns false for exe at various parts of filename', () => {
    assert.strictEqual(isFileDangerous('.exemanifesto.txt'), false);
    assert.strictEqual(isFileDangerous('runexe'), false);
    assert.strictEqual(isFileDangerous('run_exe'), false);
  });

  it('returns true for upper-case EXE by default', () => {
    assert.strictEqual(isFileDangerous('run.EXE'), true);
  });

  it('returns false for dangerous files when blocking is disabled', () => {
    setShouldBlockDangerousFileTransfers(() => false);

    assert.strictEqual(isFileDangerous('run.exe'), false);
    assert.strictEqual(isFileDangerous('signal.apk'), false);
    assert.strictEqual(isFileDangerous('downl.SettingContent-ms'), false);
  });
});
