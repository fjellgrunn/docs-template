/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Permit the compiler test's own disposable project without exposing the entire temp directory.
const project = join(tmpdir(), 'fjell docs ' + randomUUID())

export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: [process.cwd(), project] } },
  test: {
    env: { FJELL_TEST_PROJECT: project },
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
    testTimeout: 30000,
  },
})
