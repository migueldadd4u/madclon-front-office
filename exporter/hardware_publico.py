"""Public hardware readings: fixed hosts, numeric allowlist, no process data."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json
import math
import os
import platform
import re
import subprocess

FIELDS = (
    'cpu_percent', 'ram_total_bytes', 'ram_available_bytes', 'swap_used_bytes',
    'gpu_percent', 'gpu_temperature_c', 'gpu_power_w', 'disk_total_bytes',
    'disk_available_bytes',
)


def number(value, maximum=None):
    """Reject strings, booleans, NaN and infinity at the publication boundary."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    try:
        if not math.isfinite(value) or value < 0 or (maximum is not None and value > maximum):
            return None
    except (OverflowError, TypeError):
        return None
    return value


HOSTS = ('mac', 'dgx', 'geekom')
AGENT_TYPES = ('claude', 'codex', 'kimi', 'gemini', 'opencode', 'antigravity', 'hermes')
SESSIONS_DIR = os.path.expanduser('~/Library/Logs/clonmad-sesiones/vivas')
SESSION_NAME = re.compile(r'^([a-z0-9-]+)__[A-Za-z0-9-]+$')


def public_host(host_id, raw):
    if host_id not in HOSTS:
        raise ValueError('Unsupported host')
    raw = raw if isinstance(raw, dict) else {}
    result = {'id': host_id, 'sampled_at': None}
    for field in FIELDS:
        limit = 100 if field.endswith('_percent') else 150 if field == 'gpu_temperature_c' else None
        if field == 'gpu_power_w':
            limit = 10000
        elif field.endswith('_bytes'):
            limit = 2 ** 53 - 1
        value = number(raw.get(field), limit)
        if field.endswith('_bytes') and value is not None:
            value = int(value) if value == int(value) else None
        result[field] = value
    for prefix in ('ram', 'disk'):
        total, available = result[prefix + '_total_bytes'], result[prefix + '_available_bytes']
        if available is not None and (total is None or available > total):
            result[prefix + '_available_bytes'] = None
    # Timestamp is generated here; remote text never crosses the public boundary.
    if any(result[field] is not None for field in FIELDS):
        result['sampled_at'] = datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')
    return result


def run(command, timeout=1.5, input_text=None):
    try:
        result = subprocess.run(command, input=input_text, capture_output=True,
                                text=True, timeout=timeout, check=True,
                                env={**os.environ, 'LC_ALL': 'C', 'LANG': 'C'})
        return result.stdout
    except (OSError, subprocess.SubprocessError, UnicodeError):
        return ''


def parse_cpu(text):
    samples = re.findall(r'CPU usage:\s*([\d.]+)% user,\s*([\d.]+)% sys,\s*([\d.]+)% idle', text)
    if len(samples) < 2:
        return None
    return number(100 - float(samples[-1][2]), 100)


def parse_available(text):
    page = re.search(r'page size of (\d+) bytes', text)
    counts = [re.search(r'Pages ' + name + r':\s*(\d+)', text)
              for name in ('free', 'inactive', 'speculative')]
    return int(page[1]) * sum(int(count[1]) for count in counts) if page and all(counts) else None


def parse_swap(text):
    match = re.search(r'used\s*=\s*([\d.]+)([KMGT])', text)
    return round(float(match[1]) * 1024 ** ('KMGT'.index(match[2]) + 1)) if match else None


def collect_mac():
    if platform.system() != 'Darwin':
        return {}
    raw = {}
    cpu = run(['/usr/bin/top', '-l', '2', '-s', '1', '-n', '0'], timeout=6)
    raw['cpu_percent'] = parse_cpu(cpu)
    total = run(['/usr/sbin/sysctl', '-n', 'hw.memsize']).strip()
    raw['ram_total_bytes'] = int(total) if total.isdigit() else None
    raw['ram_available_bytes'] = parse_available(run(['/usr/bin/vm_stat']))
    raw['swap_used_bytes'] = parse_swap(run(['/usr/sbin/sysctl', 'vm.swapusage']))
    gpu = run(['/usr/sbin/ioreg', '-r', '-c', 'AGXAccelerator', '-l'])
    match = re.search(r'"Device Utilization %"\s*=\s*(\d+)', gpu)
    raw['gpu_percent'] = int(match[1]) if match else None
    try:
        disk = os.statvfs('/')
        raw['disk_total_bytes'] = disk.f_blocks * disk.f_frsize
        raw['disk_available_bytes'] = disk.f_bavail * disk.f_frsize
    except OSError:
        pass
    return raw


# This script is constant. No paths, hostnames, model names or process lists
# are returned, even when a remote tool fails. SSH receives no user arguments.
LINUX_SCRIPT = r'''
import json, os, subprocess, time
r = {}
def read(path):
    with open(path) as f:
        return f.read()
def cpu():
    a = list(map(int, read('/proc/stat').splitlines()[0].split()[1:9]))
    return sum(a), a[3] + a[4]
try:
    before = cpu()
    time.sleep(0.3)
    after = cpu()
    delta = after[0] - before[0]
    if delta > 0:
        r['cpu_percent'] = 100 * (1 - (after[1] - before[1]) / delta)
except Exception:
    pass
try:
    mem = {line.split(':')[0]: int(line.split()[1]) * 1024 for line in read('/proc/meminfo').splitlines()}
    r['ram_total_bytes'] = mem.get('MemTotal')
    r['ram_available_bytes'] = mem.get('MemAvailable')
    if 'SwapTotal' in mem and 'SwapFree' in mem:
        r['swap_used_bytes'] = mem['SwapTotal'] - mem['SwapFree']
except Exception:
    pass
try:
    disk = os.statvfs('/')
    r['disk_total_bytes'] = disk.f_blocks * disk.f_frsize
    r['disk_available_bytes'] = disk.f_bavail * disk.f_frsize
except Exception:
    pass
gpu = False
try:
    s = subprocess.run(['nvidia-smi', '--query-gpu=utilization.gpu,temperature.gpu,power.draw', '--format=csv,noheader,nounits'], capture_output=True, text=True, check=True, timeout=2, env={**os.environ, 'LC_ALL': 'C', 'LANG': 'C'})
    row = s.stdout.splitlines()[0].split(',')
    for key, value in zip(('gpu_percent', 'gpu_temperature_c', 'gpu_power_w'), row):
        try:
            r[key] = float(value.strip())
            gpu = True
        except ValueError:
            pass
except Exception:
    pass
if not gpu:
    import glob
    for card in sorted(glob.glob('/sys/class/drm/card*/device')):
        try:
            r['gpu_percent'] = float(read(card + '/gpu_busy_percent'))
        except Exception:
            continue
        for key, name, scale in (('gpu_temperature_c', 'temp1_input', 1000), ('gpu_power_w', 'power1_average', 1000000)):
            for path in glob.glob(card + '/hwmon/hwmon*/' + name):
                try:
                    r[key] = float(read(path)) / scale
                except Exception:
                    pass
        break
try:
    t = subprocess.run(['tmux', 'ls', '-F', 'x'], capture_output=True, text=True, timeout=2)
    r['agent_sessions'] = len(t.stdout.splitlines()) if t.returncode == 0 else 0
except Exception:
    pass
print(json.dumps(r))
'''


def collect_linux(alias):
    text = run(['/usr/bin/ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=3',
                alias, 'python3', '-'], timeout=9, input_text=LINUX_SCRIPT)
    try:
        result = json.loads(text)
        return result if isinstance(result, dict) else {}
    except (ValueError, TypeError):
        return {}


def collect_dgx():
    return collect_linux('dgx-spark-MAD')


def collect_geekom():
    return collect_linux('geekom')


def count_mac_sessions(directory=SESSIONS_DIR):
    """Only counts per fixed agent type: no session ids, folders or names leave the Mac."""
    try:
        names = os.listdir(directory)
    except OSError:
        return None
    blocked = {n[:-len('.bloqueada')] for n in names if n.endswith('.bloqueada')}
    by_type = {t: 0 for t in AGENT_TYPES}
    other = waiting = 0
    for name in names:
        match = SESSION_NAME.match(name)
        if not match:
            continue
        if match[1] in by_type:
            by_type[match[1]] += 1
        else:
            other += 1
        waiting += name in blocked
    return {'por_tipo': by_type, 'otros': other, 'esperando': waiting}


def public_agents(mac, dgx_raw):
    mac = mac if isinstance(mac, dict) else None
    tmux = number(dgx_raw.get('agent_sessions') if isinstance(dgx_raw, dict) else None, 500)
    return {
        'mac': None if mac is None else sum(mac['por_tipo'].values()) + mac['otros'],
        'esperando': None if mac is None else mac['esperando'],
        'por_tipo': None if mac is None else dict(mac['por_tipo'], otros=mac['otros']),
        'dgx': None if tmux is None else int(tmux),
    }


def collect_public_hardware():
    with ThreadPoolExecutor(max_workers=3) as pool:
        jobs = [('mac', pool.submit(collect_mac)), ('dgx', pool.submit(collect_dgx)),
                ('geekom', pool.submit(collect_geekom))]
        hosts, raws = [], {}
        for host_id, future in jobs:
            try:
                raw = future.result()
            except Exception:
                raw = {}
            raws[host_id] = raw
            hosts.append(public_host(host_id, raw))
    try:
        sessions = count_mac_sessions()
    except Exception:
        sessions = None
    return {'version': 2, 'hosts': hosts, 'agentes': public_agents(sessions, raws.get('dgx'))}


if __name__ == '__main__':
    print(json.dumps(collect_public_hardware(), allow_nan=False))
