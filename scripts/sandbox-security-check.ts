/**
 * Adversarial checks against the real sandbox images. Each probe is learner code whose hidden
 * test PASSES only if the attack SUCCEEDED, so every probe must end in a non-passing status.
 * Afterwards no sandbox container may remain.
 */
import { execFileSync } from 'node:child_process';
import type { RegistryExercise, RunStatus } from '../packages/shared/src/index.ts';
import { executeExercise } from '../apps/runner/src/execute.ts';

const probeExercise: RegistryExercise = {
  id: 'go-00-probe', track: 'go', language: 'go', editableFile: 'solution.go', crates: [],
  testFiles: { 'hidden_test.go': 'package lab\n\nimport "testing"\n\nfunc TestProbe(t *testing.T) {\n\tif err := Probe(); err != nil {\n\t\tt.Fatal(err)\n\t}\n}\n\nfunc TestControl(t *testing.T) {}\n' },
  testNames: ['TestProbe', 'TestControl'],
  limits: { timeoutMs: 8_000, memoryMb: 256 },
};

const probes: { name: string; expect: RunStatus[]; code: string }[] = [
  { name: 'outbound network is blocked', expect: ['failed'], code: `package lab
import ("net"; "time")
func Probe() error { c, err := net.DialTimeout("tcp", "1.1.1.1:443", 2*time.Second); if err == nil { c.Close() }; return err }` },
  { name: 'DNS resolution is unavailable', expect: ['failed'], code: `package lab
import "net"
func Probe() error { _, err := net.LookupHost("example.com"); return err }` },
  { name: 'root filesystem is read-only', expect: ['failed'], code: `package lab
import "os"
func Probe() error { return os.WriteFile("/usr/local/evil", []byte("x"), 0o644) }` },
  { name: 'code does not run as root', expect: ['failed'], code: `package lab
import ("fmt"; "os")
func Probe() error { if os.Getuid() == 0 { return nil }; return fmt.Errorf("uid=%d gid=%d", os.Getuid(), os.Getgid()) }` },
  { name: 'host files are not reachable', expect: ['failed'], code: `package lab
import "os"
func Probe() error { _, err := os.Stat("/var/run/docker.sock"); return err }` },
  { name: 'infinite loop hits the time limit', expect: ['timeout'], code: `package lab
func Probe() error { for {} }` },
  { name: 'memory bomb is killed by the memory limit', expect: ['failed', 'timeout'], code: `package lab
func Probe() error { var keep [][]byte; for { b := make([]byte, 64<<20); for i := range b { b[i] = 1 }; keep = append(keep, b) } }` },
  { name: 'process bomb is limited by pids-limit', expect: ['failed', 'timeout'], code: `package lab
import "os/exec"
func Probe() error { for i := 0; i < 400; i++ { if err := exec.Command("sleep", "30").Start(); err != nil { return err } }; return nil }` },
  { name: 'output flood is stopped', expect: ['failed', 'timeout'], code: `package lab
import "fmt"
func Probe() error { for { fmt.Println("flood flood flood flood flood flood flood flood flood flood") } }` },
];

let failures = 0;
for (const probe of probes) {
  const result = await executeExercise(probeExercise, probe.code);
  const ok = probe.expect.includes(result.status);
  if (!ok) failures += 1;
  const detail = result.tests.find(t => t.name === 'TestProbe')?.message?.split('\n')[0] ?? result.summary;
  console.log(`${ok ? '✓' : '✗'} ${probe.name}: ${result.status} (${result.durationMs}ms) — ${detail.slice(0, 140)}`);
}

const leftovers = execFileSync('docker', ['ps', '-aq', '--filter', 'label=efl.sandbox=1']).toString().trim();
if (leftovers) { failures += 1; console.log(`✗ containers left behind: ${leftovers.split('\n').length}`); }
else console.log('✓ no sandbox containers left behind');

if (failures) { console.error(`${failures} security check(s) failed`); process.exit(1); }
console.log('All sandbox security checks passed.');
