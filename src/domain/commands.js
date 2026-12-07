// domain/commands.js
// Единственный путь изменения мира извне (UI, devtools, туториал).
export const commands = {
  'saw/setDrive': (w, p) => {
    const m = w.station.modules[p.moduleId];
    if (!m || m.defId !== 'saw_30') return { ok: false, error: 'NOT_SAW' };
    if (p.drive !== 'auto' && p.drive !== 'fixed') return { ok: false, error: 'BAD_DRIVE' };
    m.drive = p.drive;
    if (typeof p.angle === 'number') m.fixedAngle = p.angle;
    return { ok: true };
  },

  'module/setStatus': (w, p) => {
    const m = w.station.modules[p.moduleId];
    if (!m) return { ok: false, error: 'NO_MODULE' };
    if (p.status !== 'nominal' && p.status !== 'offline') return { ok: false, error: 'BAD_STATUS' };
    m.status = p.status;
    return { ok: true };
  },
};

export function applyCommand(world, cmd, bus) {
  const fn = commands[cmd.type];
  if (!fn) return { ok: false, error: 'UNKNOWN_COMMAND' };
  const res = fn(world, cmd.payload ?? {});
  if (res.ok) bus.emit('command.applied', cmd);
  return res;
}