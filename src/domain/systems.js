// domain/systems.js
// Планировщик систем симуляции.
// Каждая система имеет phase, interval (в игровых секундах), update(world, dt, ctx).

export function createScheduler(defs) {
  // Сортируем по фазам (порядок важен), затем по order внутри фазы.
  const PHASES = ['env', 'orbit', 'station', 'resources', 'crew', 'traffic', 'economy'];
  const list = defs
    .map((d, idx) => ({
      ...d,
      next: d.offset ?? 0,
      _order: idx,
    }))
    .sort((a, b) => {
      const pa = PHASES.indexOf(a.phase), pb = PHASES.indexOf(b.phase);
      if (pa !== pb) return pa - pb;
      return (a.order ?? 0) - (b.order ?? 0);
    });

  return {
    // Прогнать dt игровых секунд.
    // Внутри — пошагово по 1 секунде, чтобы системы с interval=1 вызывались каждый тик.
    step(world, dt, ctx) {
      const target = world.tick + dt;
      while (world.tick < target) {
        for (const s of list) {
          if (world.tick < s.next) continue;
          s.update(world, s.interval, ctx);
          s.next = world.tick + s.interval;
        }
        world.tick += 1;
      }
    },

    // Для devtools: список систем.
    list() { return list.map(s => ({ id: s.id, phase: s.phase, interval: s.interval })); },
  };
}