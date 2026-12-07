// domain/station/seed.js
// Стартовая станция по дизайн-доку: Core + SAW-30 + BESS-100 + RAD-8.
export function seedStation(world) {
  const M = world.station.modules;

  M.core = {
    id: 'core', defId: 'core', name: 'Ядро «Core»',
    status: 'nominal', integrity: 100, wear: 0, drawKw: 3.0,
  };
  M.saw_1 = {
    id: 'saw_1', defId: 'saw_30', name: 'СБ «SAW-30» №1',
    status: 'nominal', integrity: 100, wear: 0, drawKw: 0.1,
    maxKw: 12, degrade: 0.02,
    drive: 'auto',          // 'auto' | 'fixed'
    fixedAngle: 0,          // рад, вокруг оси консоли (Z)
    driveAngle: 0,          // текущий угол привода (пишет симуляция)
    outputKw: 0,
  };
  M.bess_1 = {
    id: 'bess_1', defId: 'bess_100', name: 'Батарея «BESS-100»',
    status: 'nominal', integrity: 100, wear: 0, drawKw: 0.1,
  };
  M.rad_1 = {
    id: 'rad_1', defId: 'rad_8', name: 'Радиатор «RAD-8»',
    status: 'nominal', integrity: 100, wear: 0, drawKw: 0.2,
  };

  world.power = {
    genKw: 0,
    loadKw: 0,
    payloadKw: 1.0,          // полезная нагрузка (эксперименты, связь)
    socKwh: 80,
    capacityKwh: 100,
    chargeEff: 0.92,
    blackout: false,
  };
}