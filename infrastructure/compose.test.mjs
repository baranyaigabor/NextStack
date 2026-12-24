import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import {
    buildComposeArguments,
    normalizeProjectName,
    resolveDockerEnvironment,
    resolveProjectName,
} from './compose.mjs'

test('normalizes a cloned directory into a valid Compose project name', () => {
    assert.equal(normalizeProjectName(' My Product! '), 'my-product')
    assert.match(resolveProjectName('development', '/tmp/My Product'), /^my-product-[a-f0-9]{10}-dev$/)
    assert.match(resolveProjectName('production', '/tmp/My Product'), /^my-product-[a-f0-9]{10}-prod$/)
})

test('builds environment-specific Compose arguments', () => {
    const arguments_ = buildComposeArguments('development', ['up', '--detach'])

    assert.equal(arguments_[0], 'compose')
    assert.ok(arguments_.includes('docker-compose.dev.yml'))
    assert.deepEqual(arguments_.slice(-2), ['up', '--detach'])
})

test('adds Docker Desktop credential helper directory on macOS when needed', () => {
    const helperPath = '/Applications/Docker.app/Contents/Resources/bin/docker-credential-desktop'
    const environment = resolveDockerEnvironment(
        { PATH: '/usr/local/bin:/usr/bin' },
        'darwin',
        (path) => path === helperPath,
    )

    assert.equal(environment.PATH, '/Applications/Docker.app/Contents/Resources/bin:/usr/local/bin:/usr/bin')
})

test('does not change the environment when the helper is already on PATH', () => {
    const original = { PATH: '/usr/local/bin:/usr/bin' }
    const environment = resolveDockerEnvironment(
        original,
        'darwin',
        (path) => path === '/usr/local/bin/docker-credential-desktop',
    )

    assert.equal(environment, original)
})

test(
    'failed startup diagnoses recent storage errors from PostgreSQL and Redis',
    { skip: process.platform === 'win32' },
    () => {
        const directory = mkdtempSync(join(tmpdir(), 'nextstack-compose-'))
        try {
            const docker = join(directory, 'docker')
            const lines = [
                'if [ "$6" = up ]; then exit 17; fi',
                'if [ "$6" != logs ] || [ "${11}" != db ] || [ "${12}" != cache ]; then exit 3; fi',
                'printf "%s\\n" "$AUDIT_SERVICE_LOG"',
            ].join('\n')
            writeFileSync(docker, `#!/bin/sh\n${lines}\n`, { mode: 0o700 })
            writeFileSync(join(directory, 'docker-credential-desktop'), '')
            const script = fileURLToPath(new URL('./compose.mjs', import.meta.url))
            for (const [message, storageFailure] of [
                ['db | could not write file: No space left on device', true],
                ['cache | Short write while writing to the AOF file', true],
                ['db | authentication failed', false],
            ]) {
                const result = spawnSync(process.execPath, [script, 'development', 'up', '--wait'], {
                    cwd: directory,
                    env: {
                        PATH: [directory, process.env.PATH].join(delimiter),
                        APP_ID: 'test',
                        POSTGRES_PASSWORD: 'test-password',
                        AUDIT_SERVICE_LOG: message,
                    },
                    encoding: 'utf8',
                })
                assert.equal(result.status, 17, result.stderr)
                assert.equal(result.stderr.includes('Docker storage write failure'), storageFailure, result.stderr)
                assert.ok(!result.stderr.includes(message))
            }
        } finally {
            rmSync(directory, { recursive: true, force: true })
        }
    },
)
