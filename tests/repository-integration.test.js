'use strict';

const assert = require('assert');
const childProcess = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const adapter = require('../.github/hooks/scripts/redshop-continuation-adapter.cjs');

const documentationSourceRoot = path.resolve(__dirname, '..');
const coreSourceRoot = process.argv[2];
if (!coreSourceRoot || !path.isAbsolute(coreSourceRoot)) {
    throw new Error('Pass the absolute redSHOP Core checkout path.');
}
const contractPath = '.github/hooks/scripts/repository-integration-contract.json';
const contract = JSON.parse(fs.readFileSync(path.join(coreSourceRoot, contractPath), 'utf8'));
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'redshop-docs-integration-'));
const configVariable = process.platform === 'win32' ? 'LOCALAPPDATA' : 'XDG_CONFIG_HOME';
const previousConfigRoot = process.env[configVariable];
const configRoot = path.join(temporaryRoot, 'user-config');

function runGit(root, args, allowFailure) {
    const result = childProcess.spawnSync('git', ['-C', root].concat(args), {
        encoding: 'utf8',
        timeout: 15000,
        windowsHide: true,
    });
    if (!allowFailure) {
        assert.strictEqual(result.status, 0,
            String(result.stderr || result.stdout || 'Git command failed.'));
    }
    return { status: result.status, stdout: String(result.stdout || '').trim() };
}

function initializeRepository(root, branch, remote, files) {
    fs.mkdirSync(root, { recursive: true });
    runGit(root, ['init', '-q']);
    runGit(root, ['checkout', '-q', '-b', branch]);
    runGit(root, ['config', 'user.name', 'redSHOP documentation integration test']);
    runGit(root, ['config', 'user.email', 'integration@example.invalid']);
    runGit(root, ['remote', 'add', 'origin', remote]);
    Object.keys(files).forEach(function (relativePath) {
        const destination = path.join(root, relativePath);
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.copyFileSync(files[relativePath], destination);
    });
    runGit(root, ['add', '.']);
    runGit(root, ['commit', '-q', '-m', 'Create integration fixture']);
    runGit(root, ['update-ref', 'refs/remotes/origin/' + branch, 'HEAD']);
}

function fingerprint(coreRoot) {
    const hash = crypto.createHash('sha256');
    contract.engineFiles.forEach(function (relativePath) {
        const objectId = runGit(coreRoot, ['rev-parse', '--verify', 'HEAD:' + relativePath]).stdout;
        hash.update(relativePath + '\0' + objectId + '\n', 'utf8');
    });
    return hash.digest('hex');
}

function expectIntegrationError(callback, code) {
    assert.throws(callback, function (error) {
        return error && error.code === code;
    });
}

function removeTree(directory) {
    if (!fs.existsSync(directory)) return;
    fs.readdirSync(directory).forEach(function (name) {
        const target = path.join(directory, name);
        const stat = fs.lstatSync(target);
        if (stat.isDirectory() && !stat.isSymbolicLink()) removeTree(target);
        else fs.unlinkSync(target);
    });
    fs.rmdirSync(directory);
}

try {
    const coreRoot = path.join(temporaryRoot, 'core-worktree');
    const documentationRoot = path.join(temporaryRoot, 'documentation-worktree');
    const registryFixture = path.join(temporaryRoot, 'projects.json');
    fs.writeFileSync(registryFixture, JSON.stringify({
        projects: [{ id: 'DOCS-001', assignments: [] }],
    }, null, 2) + '\n', 'utf8');
    const coreFiles = {
        'package.json': path.join(coreSourceRoot, 'package.json'),
        'gulpfile.js': path.join(coreSourceRoot, 'gulpfile.js'),
        'docs/project-dashboard/projects.json': registryFixture,
        '.github/hooks/redshop-continuation.json':
            path.join(coreSourceRoot, '.github', 'hooks', 'redshop-continuation.json'),
    };
    contract.engineFiles.forEach(function (relativePath) {
        coreFiles[relativePath] = path.join(coreSourceRoot, relativePath);
    });
    initializeRepository(coreRoot, 'develop', 'https://github.com/Rmh1978/redSHOP-rmh.git', coreFiles);
    initializeRepository(documentationRoot, 'modernize',
        'https://github.com/Rmh1978/redSHOP-documentation.git', {
            '.github/hooks/redshop-continuation.json':
                path.join(documentationSourceRoot, '.github', 'hooks', 'redshop-continuation.json'),
            '.github/hooks/scripts/redshop-continuation-adapter.cjs':
                path.join(documentationSourceRoot, '.github', 'hooks', 'scripts',
                    'redshop-continuation-adapter.cjs'),
        });

    const record = {
        repositoryId: 'Rmh1978/redSHOP-documentation',
        taskRoot: documentationRoot,
        taskRemote: 'Rmh1978/redSHOP-documentation',
        taskBranch: 'modernize',
        coreRoot: coreRoot,
        coreRemote: 'Rmh1978/redSHOP-rmh',
        coreBranch: 'develop',
        coreCommit: runGit(coreRoot, ['rev-parse', 'HEAD']).stdout,
        engineFingerprint: fingerprint(coreRoot),
        engineCompatibilityVersion: contract.engineCompatibilityVersion,
        integrationContractVersion: contract.version,
        adapterApiVersion: contract.adapterApiVersion,
        updatedAt: new Date().toISOString(),
    };

    let validated = adapter.validateRegistration(record, documentationRoot);
    assert.strictEqual(validated.core.engineFingerprint, record.engineFingerprint);

    runGit(coreRoot, ['update-ref', '-d', 'refs/remotes/origin/develop']);
    validated = adapter.validateRegistration(record, documentationRoot);
    assert.strictEqual(validated.core.engineFingerprint, record.engineFingerprint);
    runGit(coreRoot, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);

    fs.writeFileSync(path.join(coreRoot, 'unrelated-fixture.txt'), 'unrelated Core change\n', 'utf8');
    runGit(coreRoot, ['add', 'unrelated-fixture.txt']);
    runGit(coreRoot, ['commit', '-q', '-m', 'Advance unrelated Core revision']);
    runGit(coreRoot, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);
    validated = adapter.validateRegistration(record, documentationRoot);
    assert.strictEqual(validated.core.commit, runGit(coreRoot, ['rev-parse', 'HEAD']).stdout);
    assert.strictEqual(validated.core.engineFingerprint, record.engineFingerprint);

    const enginePath = path.join(coreRoot, '.github', 'hooks', 'scripts', 'assignment-event.cjs');
    const engineContent = fs.readFileSync(enginePath, 'utf8');
    fs.appendFileSync(enginePath, '\n// compatible adapter test update\n', 'utf8');
    expectIntegrationError(function () {
        adapter.validateRegistration(record, documentationRoot);
    }, 'engine-file-modified');
    fs.writeFileSync(enginePath, engineContent + '\n// compatible adapter test update\n', 'utf8');
    runGit(coreRoot, ['add', '.github/hooks/scripts/assignment-event.cjs']);
    runGit(coreRoot, ['commit', '-q', '-m', 'Advance compatible engine revision']);
    runGit(coreRoot, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);
    validated = adapter.validateRegistration(record, documentationRoot);
    assert.notStrictEqual(validated.core.engineFingerprint, record.engineFingerprint);

    runGit(coreRoot, ['update-ref', '-d', 'refs/remotes/origin/develop']);
    expectIntegrationError(function () {
        adapter.validateRegistration(record, documentationRoot);
    }, 'core-update-unverified');
    runGit(coreRoot, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);

    const currentContractPath = path.join(coreRoot, contractPath);
    const incompatibleContract = JSON.parse(fs.readFileSync(currentContractPath, 'utf8'));
    incompatibleContract.engineCompatibilityVersion += 1;
    fs.writeFileSync(currentContractPath, JSON.stringify(incompatibleContract, null, 2) + '\n', 'utf8');
    runGit(coreRoot, ['add', contractPath]);
    runGit(coreRoot, ['commit', '-q', '-m', 'Advance integration compatibility epoch']);
    runGit(coreRoot, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);
    expectIntegrationError(function () {
        adapter.validateRegistration(record, documentationRoot);
    }, 'core-update-required');

    process.env[configVariable] = configRoot;
    const failOpen = childProcess.spawnSync(process.execPath, [
        path.join(documentationSourceRoot, '.github', 'hooks', 'scripts',
            'redshop-continuation-adapter.cjs'),
        'userPromptSubmitted',
    ], {
        cwd: documentationRoot,
        input: JSON.stringify({}),
        encoding: 'utf8',
        env: Object.assign({}, process.env, { [configVariable]: configRoot }),
        timeout: 30000,
        windowsHide: true,
    });
    assert.strictEqual(failOpen.status, 0, failOpen.stderr);
    assert.ok(failOpen.stderr.includes('registration-missing'));
    assert.ok(JSON.parse(failOpen.stdout).additionalContext.includes('no assignment ownership'));
    console.log('Documentation adapter compatibility and fail-open tests passed.');
} finally {
    if (previousConfigRoot === undefined) delete process.env[configVariable];
    else process.env[configVariable] = previousConfigRoot;
    removeTree(temporaryRoot);
}
