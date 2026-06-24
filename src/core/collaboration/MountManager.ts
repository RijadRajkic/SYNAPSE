import * as fs from 'fs';
import * as path from 'path';
import { execSync, execFile } from 'child_process';
import { Logger } from '../../utils/Logger';
import { SynapseIgnore } from '../SynapseIgnore';

export interface MountConfig {
    username: string;
    sshHost: string;
    sshPort: number;
    sshUser: string;
    remotePath: string;
    sshKey?: string;
}

interface ActiveMount {
    config: MountConfig;
    mountPoint: string;
    mountedAt: number;
    pid?: number;
}

export interface ScanResult {
    nodes: any[];
    edges: any[];
    clusters: any[];
}

// sshMountPath 검증: 클라이언트 프로젝트 폴더 경로만 허용
// 루트("/") 또는 path traversal("../") 차단
// 시스템 중요 디렉토리 정확히 차단 (하위 디렉토리는 허용)
export function validateMountPath(remotePath: string): boolean {
    if (!remotePath || typeof remotePath !== 'string') return false;
    if (remotePath === '/') return false;
    if (!remotePath.startsWith('/')) return false;
    if (remotePath.includes('..')) return false;
    if (remotePath.includes('~')) return false;
    if (remotePath.includes('*') || remotePath.includes('?')) return false;

    // 시스템 루트 디렉토리만 차단 (정확히 일치)
    const normalized = remotePath.replace(/\/+$/, ''); // trailing slash 제거
    const forbiddenRoots = ['/home', '/etc', '/root', '/var', '/usr', '/bin', '/sbin', '/opt', '/tmp', '/proc', '/sys', '/dev', '/boot', '/lib', '/lib64', '/snap'];
    if (forbiddenRoots.includes(normalized)) return false;

    return true;
}

// SSH 연결 필드 검증: execFile(인자 배열)로 셸을 거치지 않으므로 주입은 불가능하지만,
// 형식이 올바른지 한 번 더 확인하여 잘못된 설정을 조기에 거부한다.
export function validateSshFields(config: { sshHost: string; sshUser: string; sshPort: number; sshKey?: string }): boolean {
    if (!/^[A-Za-z0-9._:-]+$/.test(config.sshHost || '')) return false;       // hostname or IPv4/IPv6
    if (!/^[A-Za-z0-9._-]+$/.test(config.sshUser || '')) return false;        // unix username
    if (!Number.isInteger(config.sshPort) || config.sshPort < 1 || config.sshPort > 65535) return false;
    if (config.sshKey !== undefined && !/^[A-Za-z0-9._/\\:~-]+$/.test(config.sshKey)) return false;
    return true;
}

export class MountManager {
    private static instance: MountManager;
    private mounts: Map<string, ActiveMount> = new Map();
    private mountRoot: string = '';
    private initialized: boolean = false;
    private ignore: SynapseIgnore | null = null;

    static getInstance(): MountManager {
        if (!MountManager.instance) {
            MountManager.instance = new MountManager();
        }
        return MountManager.instance;
    }

    setIgnore(ignore: SynapseIgnore): void {
        this.ignore = ignore;
    }

    initialize(projectRoot: string): void {
        this.mountRoot = path.join(projectRoot, '.synapse', 'mnt');
        if (!fs.existsSync(this.mountRoot)) {
            fs.mkdirSync(this.mountRoot, { recursive: true });
        }
        this.initialized = true;
        Logger.info(`[MountManager] Mount root: ${this.mountRoot}`);
    }

    isSshfsAvailable(): boolean {
        try {
            execSync('which sshfs', { stdio: 'pipe' });
            return true;
        } catch {
            return false;
        }
    }

    async mount(config: MountConfig): Promise<string> {
        if (!this.initialized) {
            throw new Error('[MountManager] Not initialized');
        }
        if (!this.isSshfsAvailable()) {
            throw new Error('[MountManager] sshfs is not installed. Install with: sudo apt install sshfs');
        }
        if (!validateMountPath(config.remotePath)) {
            throw new Error(`[MountManager] Invalid remotePath: "${config.remotePath}". Must be an absolute project path (not "/", no "../", no "~").`);
        }
        if (!validateSshFields(config)) {
            throw new Error(`[MountManager] Invalid SSH connection fields (host/user/port/key).`);
        }
        if (this.mounts.has(config.username)) {
            const existing = this.mounts.get(config.username)!;
            Logger.info(`[MountManager] Already mounted: ${config.username} at ${existing.mountPoint}`);
            return existing.mountPoint;
        }

        const mountPoint = path.join(this.mountRoot, config.username);
        if (!fs.existsSync(mountPoint)) {
            fs.mkdirSync(mountPoint, { recursive: true });
        }

        // execFile + 인자 배열: 셸을 거치지 않으므로 host/user/path 값으로 인한 명령 주입이 불가능하다.
        const args = ['-o', 'default_permissions'];
        if (config.sshKey) { args.push('-o', `IdentityFile=${config.sshKey}`); }
        args.push('-p', String(config.sshPort));
        args.push(`${config.sshUser}@${config.sshHost}:${config.remotePath}`, mountPoint);

        return new Promise((resolve, reject) => {
            execFile('sshfs', args, { timeout: 10000 }, (error, stdout, stderr) => {
                if (error) {
                    Logger.error(`[MountManager] Mount failed for ${config.username}: ${stderr || error.message}`);
                    reject(new Error(`Mount failed: ${stderr || error.message}`));
                    return;
                }
                this.mounts.set(config.username, {
                    config,
                    mountPoint,
                    mountedAt: Date.now()
                });
                Logger.info(`[MountManager] Mounted ${config.sshUser}@${config.sshHost}:${config.remotePath} → ${mountPoint}`);
                resolve(mountPoint);
            });
        });
    }

    async unmount(username: string): Promise<void> {
        const mount = this.mounts.get(username);
        if (!mount) {
            Logger.warn(`[MountManager] No mount found for: ${username}`);
            return;
        }

        return new Promise((resolve) => {
            // execFile cannot express the shell OR-chain, so try each unmounter in turn.
            // ENOENT (binary missing, e.g. no fusermount v2) is treated like a nonzero exit → fall through.
            const attempts: Array<[string, string[]]> = [
                ['fusermount3', ['-u', mount.mountPoint]],
                ['fusermount', ['-u', mount.mountPoint]],
                ['umount', ['-l', mount.mountPoint]],
            ];
            const finish = () => {
                this.mounts.delete(username);
                Logger.info(`[MountManager] Unmounted: ${username}`);
                resolve();
            };
            const tryNext = (i: number): void => {
                if (i >= attempts.length) { finish(); return; }
                const [bin, args] = attempts[i];
                execFile(bin, args, { timeout: 5000 }, (error) => {
                    if (error) { tryNext(i + 1); return; }
                    finish();
                });
            };
            tryNext(0);
        });
    }

    isMounted(username: string): boolean {
        return this.mounts.has(username);
    }

    getMountPoint(username: string): string | null {
        const mount = this.mounts.get(username);
        return mount ? mount.mountPoint : null;
    }

    getMountConfig(username: string): MountConfig | null {
        const mount = this.mounts.get(username);
        return mount ? mount.config : null;
    }

    getAllMounts(): { username: string; mountPoint: string; mountedAt: number }[] {
        return Array.from(this.mounts.entries()).map(([username, m]) => ({
            username,
            mountPoint: m.mountPoint,
            mountedAt: m.mountedAt
        }));
    }

    scanMount(username: string): ScanResult {
        const mountPoint = this.getMountPoint(username);
        if (!mountPoint || !fs.existsSync(mountPoint)) {
            return { nodes: [], edges: [], clusters: [] };
        }
        return this._scanDirectory(mountPoint, username);
    }

    private _scanDirectory(rootPath: string, clientLabel: string): ScanResult {
        const nodes: any[] = [];
        const edges: any[] = [];
        const clusters: any[] = [];
        const sourceExtensions = new Set(['.py', '.ts', '.js', '.rs', '.cpp', '.c', '.go', '.java', '.kt', '.swift', '.tsx', '.jsx']);
        const ignore = this.ignore;

        function walk(dir: string) {
            let entries: fs.Dirent[];
            try {
                entries = fs.readdirSync(dir, { withFileTypes: true });
            } catch {
                return;
            }
            for (const entry of entries) {
                const fullPath = path.join(dir, entry.name);
                const relPath = path.relative(rootPath, fullPath);
                if (entry.name.startsWith('.') && entry.name !== '.') continue;
                if (entry.isDirectory()) {
                    if (entry.name === 'node_modules' || entry.name === 'target' || entry.name === '.git') continue;
                    if (ignore && ignore.isIgnored(relPath)) continue;
                    const clusterId = `client_${clientLabel}_folder_${relPath.replace(/[\/\\]/g, '_')}`;
                    clusters.push({
                        id: clusterId,
                        label: entry.name,
                        path: relPath,
                        clientLayer: clientLabel
                    });
                    walk(fullPath);
                } else if (entry.isFile()) {
                    const ext = path.extname(entry.name).toLowerCase();
                    const isSource = sourceExtensions.has(ext);
                    if (ignore && ignore.isIgnored(relPath)) continue;
                    nodes.push({
                        id: `client_${clientLabel}_${relPath}`,
                        label: entry.name,
                        type: isSource ? 'file' : 'doc',
                        layer: isSource ? 'user' : 'user',
                        data: {
                            file: relPath,
                            path: relPath,
                            extension: ext,
                            clientLayer: clientLabel
                        },
                        clientLayer: clientLabel
                    });
                }
            }
        }

        walk(rootPath);
        return { nodes, edges, clusters };
    }

    async unmountAll(): Promise<void> {
        for (const username of Array.from(this.mounts.keys())) {
            await this.unmount(username);
        }
    }
}
