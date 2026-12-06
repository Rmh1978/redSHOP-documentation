'use strict';

const childProcess = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CORE_REPOSITORY = 'Rmh1978/redSHOP-rmh';
const DOCUMENTATION_REPOSITORY = 'Rmh1978/redSHOP-documentation';
const CORE_BRANCH = 'develop';
const DOCUMENTATION_BRANCH = 'modernize';
const CONTRACT_PATH = '.github/hooks/scripts/repository-integration-contract.json';
const ENGINE_FILES = [
    '.github/hooks/scripts/repository-integration.cjs',
    CONTRACT_PATH,
    '.github/hooks/scripts/continuation-user-prompt.cjs',
    '.github/hooks/scripts/agent-stop-continuation.cjs',
    '.github/hooks/scripts/continuation-core.cjs',
    '.github/hooks/scripts/assignment-event.cjs',
    '.github/hooks/scripts/assignment-workflow.cjs',
    'redGulp/tasks/project-progress/assignment-registry.js',
    'redGulp/tasks/project-progress/generator.js',
    'redGulp/tasks/project-progress/registry-cli.js',
    'redGulp/tasks/project-progress/git-sync.js',
];
const MAX_HOOK_INPUT_BYTES = 1024 * 1024;
const MAX_HOOK_OUTPUT_BYTES = 256 * 1024;
const HOOK_TIMEOUT_MS = 25000;
const LEGACY_CONFIG_VERSION = 1;
const CONFIG_VERSION = 2;

function fail(code) {
    const error = new Error(code);
    error.code = code;
    throw error;
}

function normalizedPath(value) {
    let resolved;
    try {
        resolved = fs.realpathSync(path.resolve(value));
    } catch (error) {
        fail('repository-path-unavailable');
    }
    return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function samePath(left, right) {
    return normalizedPath(left) === normalizedPath(right);
}

function configPath(environment, platform, homeDirectory) {
    environment = environment || process.env;
    platform = platform || process.platform;
    homeDirectory = homeDirectory || os.homedir();
    const base = platform === 'win32'
        ? environment.LOCALAPPDATA || path.join(homeDirectory, 'AppData', 'Local')
        : environment.XDG_CONFIG_HOME || path.join(homeDirectory, '.config');
    return path.join(base, 'redSHOP', 'continuation', 'repositories.json');
}

function safeEnvironment() {
    const result = {};
    [
        'PATH', 'Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'USERPROFILE',
        'LOCALAPPDATA', 'APPDATA', 'HOME', 'HOMEDRIVE', 'HOMEPATH', 'LANG',
        'LC_ALL', 'LC_CTYPE', 'XDG_CONFIG_HOME', 'REDSHOP_AGENT_CONTINUATION',
    ].forEach(function (key) {
        if (typeof process.env[key] === 'string') result[key] = process.env[key];
    });
    result.GIT_TERMINAL_PROMPT = '0';
    result.GCM_INTERACTIVE = 'Never';
    return result;
}

function git(root, args, allowFailure) {
    const result = childProcess.spawnSync('git', ['-C', root].concat(args), {
        cwd: root,
        encoding: 'utf8',
        env: safeEnvironment(),
        shell: false,
        timeout: 10000,
        maxBuffer: 128 * 1024,
        windowsHide: true,
    });
    if (result.error || (result.status !== 0 && !allowFailure)) fail('git-validation-failed');
    return { status: result.status, stdout: String(result.stdout || '').trim() };
}

function repositoryIdentity(remote) {
    const value = String(remote || '').trim()
        .replace(/^https?:\/\/github\.com\//i, '')
        .replace(/^ssh:\/\/git@github\.com\//i, '')
        .replace(/^git@github\.com:/i, '')
        .replace(/^git:\/\/github\.com\//i, '')
        .replace(/\.git$/i, '')
        .replace(/\/+$/, '');
    return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(value) ? value.toLowerCase() : null;
}

function gitRoot(root, repository, branch) {
    const resolved = normalizedPath(root);
    const top = git(resolved, ['rev-parse', '--show-toplevel']).stdout;
    if (!samePath(top, resolved)
        || repositoryIdentity(git(resolved, ['remote', 'get-url', 'origin']).stdout) !== repository.toLowerCase()
        || git(resolved, ['symbolic-ref', '--quiet', '--short', 'HEAD']).stdout !== branch) {
        fail('repository-identity-mismatch');
    }
    const commit = git(resolved, ['rev-parse', '--verify', 'HEAD^{commit}']).stdout;
    if (!/^[a-f0-9]{40}$/i.test(commit)) fail('git-commit-invalid');
    return { root: resolved, branch: branch, commit: commit };
}

function readConfig(file) {
    let stat;
    try {
        stat = fs.lstatSync(file);
    } catch (error) {
        fail(error.code === 'ENOENT' ? 'registration-missing' : 'registration-unavailable');
    }
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 64 * 1024) {
        fail('registration-invalid');
    }
    let config;
    try {
        config = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        fail('registration-invalid');
    }
    if (!config || ![LEGACY_CONFIG_VERSION, CONFIG_VERSION].includes(config.version)
        || !Array.isArray(config.registrations)) {
        fail('registration-invalid');
    }
    return config;
}

function validateEngineFiles(coreRoot) {
    const fingerprint = crypto.createHash('sha256');
    ENGINE_FILES.forEach(function (relativePath) {
        const absolute = path.join(coreRoot, relativePath);
        let stat;
        try {
            stat = fs.lstatSync(absolute);
        } catch (error) {
            fail('engine-file-missing');
        }
        if (!stat.isFile() || stat.isSymbolicLink()
            || git(coreRoot, ['cat-file', '-e', 'HEAD:' + relativePath], true).status !== 0) {
            fail('engine-file-uncommitted');
        }
        const objectId = git(coreRoot, ['rev-parse', '--verify', 'HEAD:' + relativePath]).stdout;
        if (!/^[a-f0-9]{40,64}$/i.test(objectId)) fail('engine-file-uncommitted');
        fingerprint.update(relativePath + '\0' + objectId + '\n', 'utf8');
    });
    if (git(coreRoot, ['status', '--porcelain=v1', '--'].concat(ENGINE_FILES)).stdout) {
        fail('engine-file-modified');
    }
    return fingerprint.digest('hex');
}

function validateRegistration(record, documentationRoot) {
    const commonKeys = [
        'repositoryId', 'taskRoot', 'taskRemote', 'taskBranch',
        'coreRoot', 'coreRemote', 'coreBranch', 'coreCommit',
        'adapterApiVersion', 'updatedAt',
    ];
    const legacyKeys = commonKeys.slice();
    const currentKeys = commonKeys.concat([
        'engineFingerprint', 'engineCompatibilityVersion', 'integrationContractVersion',
    ]);
    const actualKeys = record && typeof record === 'object' && !Array.isArray(record)
        ? Object.keys(record).sort().join(',')
        : '';
    const isLegacy = actualKeys === legacyKeys.sort().join(',');
    if (!record || typeof record !== 'object' || Array.isArray(record)
        || (actualKeys !== currentKeys.sort().join(',') && !isLegacy)
        || record.repositoryId !== DOCUMENTATION_REPOSITORY
        || record.taskRemote !== DOCUMENTATION_REPOSITORY
        || record.taskBranch !== DOCUMENTATION_BRANCH
        || record.coreRemote !== CORE_REPOSITORY
        || record.coreBranch !== CORE_BRANCH
        || record.adapterApiVersion !== 1
        || !/^[a-f0-9]{40}$/i.test(record.coreCommit || '')
        || (!isLegacy && (!/^[a-f0-9]{64}$/i.test(record.engineFingerprint || '')
            || !Number.isSafeInteger(record.engineCompatibilityVersion)
            || record.engineCompatibilityVersion < 1
            || record.integrationContractVersion !== 1))
        || !Number.isFinite(Date.parse(record.updatedAt))
        || !samePath(record.taskRoot, documentationRoot)) {
        fail('registration-incompatible');
    }

    const documentation = gitRoot(
        documentationRoot,
        DOCUMENTATION_REPOSITORY,
        DOCUMENTATION_BRANCH
    );
    const core = gitRoot(record.coreRoot, CORE_REPOSITORY, CORE_BRANCH);
    let manifest;
    try {
        manifest = JSON.parse(fs.readFileSync(path.join(core.root, 'package.json'), 'utf8'));
    } catch (error) {
        fail('core-identity-invalid');
    }
    if (!manifest || manifest.name !== 'redSHOP'
        || !fs.existsSync(path.join(core.root, 'gulpfile.js'))) {
        fail('core-identity-invalid');
    }
    let contract;
    try {
        contract = JSON.parse(fs.readFileSync(path.join(core.root, CONTRACT_PATH), 'utf8'));
    } catch (error) {
        fail('contract-invalid');
    }
    if (!contract || contract.version !== 1 || contract.adapterApiVersion !== 1
        || !Number.isSafeInteger(contract.engineCompatibilityVersion)
        || contract.engineCompatibilityVersion < 1
        || contract.coreRepositoryId !== CORE_REPOSITORY
        || contract.documentationRepositoryId !== DOCUMENTATION_REPOSITORY
        || contract.coreBranch !== CORE_BRANCH
        || contract.documentationBranch !== DOCUMENTATION_BRANCH
        || JSON.stringify(contract.engineFiles) !== JSON.stringify(ENGINE_FILES)) {
        fail('contract-incompatible');
    }
    const contractKeys = [
        'adapterApiVersion', 'coreBranch', 'coreRepositoryId',
        'documentationBranch', 'documentationRepositoryId',
        'engineCompatibilityVersion', 'engineFiles', 'version',
    ];
    if (Object.keys(contract).sort().join(',') !== contractKeys.sort().join(',')) {
        fail('contract-incompatible');
    }
    const engineFingerprint = validateEngineFiles(core.root);
    if (isLegacy
        || record.integrationContractVersion !== contract.version
        || record.adapterApiVersion !== contract.adapterApiVersion
        || record.engineCompatibilityVersion !== contract.engineCompatibilityVersion) {
        fail('core-update-required');
    }
    if (record.engineFingerprint !== engineFingerprint) {
        const originCommit = git(core.root, [
            'rev-parse', '--verify', 'refs/remotes/origin/develop^{commit}',
        ], true);
        if (originCommit.status !== 0 || originCommit.stdout !== core.commit) {
            fail('core-update-unverified');
        }
        if (git(core.root, [
            'merge-base', '--is-ancestor', record.coreCommit, core.commit,
        ], true).status !== 0) {
            fail('core-history-not-forward');
        }
    }
    return {
        documentation: documentation,
        core: Object.assign({}, core, { engineFingerprint: engineFingerprint }),
    };
}

function failOpen(event, errorCode) {
    process.stderr.write('redshop-documentation-hook: ' + errorCode + '\n');
    const output = event === 'userPromptSubmitted'
        ? { additionalContext: 'Shared redSHOP project management is unavailable; no assignment ownership may be assumed.' }
        : {};
    process.stdout.write(JSON.stringify(output) + '\n');
}

function run(event) {
    if (!['userPromptSubmitted', 'agentStop'].includes(event)) {
        failOpen(event, 'unsupported-event');
        return;
    }
    try {
        const documentationRoot = git(process.cwd(), ['rev-parse', '--show-toplevel']).stdout;
        const documentation = gitRoot(
            documentationRoot,
            DOCUMENTATION_REPOSITORY,
            DOCUMENTATION_BRANCH
        );
        const config = readConfig(configPath());
        const record = config.registrations.find(function (item) {
            return item && typeof item.taskRoot === 'string'
                && samePath(item.taskRoot, documentation.root);
        });
        if (!record) fail('registration-not-found');
        const validated = validateRegistration(record, documentation.root);
        const adapter = path.join(validated.core.root, '.github', 'hooks', 'scripts', 'repository-integration.cjs');
        const input = fs.readFileSync(0);
        if (input.length > MAX_HOOK_INPUT_BYTES) fail('hook-input-too-large');
        const result = childProcess.spawnSync(process.execPath, [adapter, 'hook', event], {
            cwd: documentation.root,
            input: input,
            encoding: 'utf8',
            env: safeEnvironment(),
            shell: false,
            timeout: HOOK_TIMEOUT_MS,
            maxBuffer: MAX_HOOK_OUTPUT_BYTES,
            windowsHide: true,
        });
        if (result.error) {
            fail(result.error.code === 'ETIMEDOUT' ? 'core-adapter-timeout' : 'core-adapter-failed');
        }
        if (result.status !== 0) fail('core-adapter-failed');
        let output;
        try {
            output = JSON.parse(result.stdout);
        } catch (error) {
            fail('core-adapter-output-invalid');
        }
        if (!output || typeof output !== 'object' || Array.isArray(output)) {
            fail('core-adapter-output-invalid');
        }
        process.stdout.write(JSON.stringify(output) + '\n');
    } catch (error) {
        failOpen(event, error.code || 'integration-unavailable');
    }
}

module.exports = {
    configPath: configPath,
    repositoryIdentity: repositoryIdentity,
    validateRegistration: validateRegistration,
    run: run,
};

if (require.main === module) run(process.argv[2]);
