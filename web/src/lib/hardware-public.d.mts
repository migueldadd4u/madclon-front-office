export type PublicHardwareHost = {
  id: 'mac' | 'dgx' | 'geekom'; sampled_at: string | null;
  cpu_percent: number | null; ram_total_bytes: number | null; ram_available_bytes: number | null;
  swap_used_bytes: number | null; gpu_percent: number | null; gpu_temperature_c: number | null;
  gpu_power_w: number | null; disk_total_bytes: number | null; disk_available_bytes: number | null;
}
export type PublicAgents = {
  mac: number | null; esperando: number | null; dgx: number | null
  por_tipo: Record<'claude' | 'codex' | 'kimi' | 'gemini' | 'opencode' | 'antigravity' | 'hermes' | 'otros', number> | null
}
export type PublicHardware = {version: 1; hosts: PublicHardwareHost[]} | {version: 2; hosts: PublicHardwareHost[]; agentes: PublicAgents}
export function isPublicHardware(value: unknown): value is PublicHardware
export const HARDWARE_INVENTORY: {id: 'mac' | 'dgx' | 'geekom'; name: string; stack: string; chip: string; cpuCores: number; gpu: string; gpuCores: number | null; memory: number; memoryUnit: string; bandwidthGBs: number | null; source: string; verifiedAt: string}[]
export const HARDWARE_VERIFIED_AT: string
export const FP4_PFLOPS: number
export const HARDWARE_BENCHMARK: {date: string; model: string; engine: string; context: number; concurrency: number; macSingle: number[]; dgxSingle: number[]; macAggregate: number; dgxAggregate: number}
