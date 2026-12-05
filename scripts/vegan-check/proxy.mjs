// Node's built-in fetch ignores HTTPS_PROXY unless NODE_USE_ENV_PROXY=1 is set when Node starts.
// Some networks (offices, cloud sandboxes) force traffic through a proxy. If one is configured
// and Node was not told to use it, re-run this same command with the setting turned on.
// On a normal home computer there is no proxy variable, so this does nothing.
import { spawnSync } from 'node:child_process';

export function ensureProxySupport() {
  const e = process.env;
  const proxy = e.HTTPS_PROXY || e.https_proxy || e.HTTP_PROXY || e.http_proxy;
  if (!proxy || e.NODE_USE_ENV_PROXY === '1') return;
  const r = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: 'inherit',
    env: { ...e, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' },
  });
  process.exit(r.status ?? 1);
}
