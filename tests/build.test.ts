/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('package build', () => {
  it('generates the main and config declaration entry points', () => {
    execFileSync('npm', ['run', 'build'], { cwd: process.cwd(), stdio: 'pipe' });
    expect(existsSync('dist/index.d.ts')).toBe(true);
    expect(existsSync('dist/config/index.d.ts')).toBe(true);
    expect(existsSync('dist/scripts/copy-docs.js')).toBe(true);
  }, 60000);
});
