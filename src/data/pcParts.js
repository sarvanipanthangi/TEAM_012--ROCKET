// Sample PC components. Prices are illustrative, not live.
export const PC_SLOTS = [
  { id: 'cpu', label: 'Processor', required: true },
  { id: 'gpu', label: 'Graphics card', required: false },
  { id: 'motherboard', label: 'Motherboard', required: true },
  { id: 'ram', label: 'Memory', required: true },
  { id: 'storage', label: 'Storage', required: true },
  { id: 'psu', label: 'Power supply', required: true },
  { id: 'case', label: 'Case', required: true },
];

export const PC_PARTS = {
  cpu: [
    { id: 'r5-7600', name: 'AMD Ryzen 5 7600', price: 18499, socket: 'AM5', watts: 88, igpu: true },
    { id: 'r7-7800x3d', name: 'AMD Ryzen 7 7800X3D', price: 36999, socket: 'AM5', watts: 162, igpu: true },
    { id: 'i5-14400f', name: 'Intel Core i5-14400F', price: 15999, socket: 'LGA1700', watts: 148, igpu: false },
    { id: 'i7-14700k', name: 'Intel Core i7-14700K', price: 34999, socket: 'LGA1700', watts: 253, igpu: true },
  ],
  gpu: [
    { id: 'rtx4060', name: 'GeForce RTX 4060 8 GB', price: 28999, watts: 115, length: 240 },
    { id: 'rtx4070s', name: 'GeForce RTX 4070 Super 12 GB', price: 62999, watts: 220, length: 300 },
    { id: 'rtx4080s', name: 'GeForce RTX 4080 Super 16 GB', price: 109999, watts: 320, length: 340 },
    { id: 'rx7800xt', name: 'Radeon RX 7800 XT 16 GB', price: 48999, watts: 263, length: 320 },
  ],
  motherboard: [
    { id: 'b650m', name: 'B650M micro-ATX (AM5, DDR5)', price: 12999, socket: 'AM5', ramType: 'DDR5', form: 'mATX' },
    { id: 'x670e', name: 'X670E ATX (AM5, DDR5)', price: 27999, socket: 'AM5', ramType: 'DDR5', form: 'ATX' },
    { id: 'b760-d4', name: 'B760M micro-ATX (LGA1700, DDR4)', price: 10499, socket: 'LGA1700', ramType: 'DDR4', form: 'mATX' },
    { id: 'z790', name: 'Z790 ATX (LGA1700, DDR5)', price: 24999, socket: 'LGA1700', ramType: 'DDR5', form: 'ATX' },
  ],
  ram: [
    { id: 'd4-16', name: '16 GB DDR4-3200 (2×8)', price: 3999, ramType: 'DDR4', watts: 8 },
    { id: 'd5-16', name: '16 GB DDR5-5600 (2×8)', price: 6499, ramType: 'DDR5', watts: 8 },
    { id: 'd5-32', name: '32 GB DDR5-6000 (2×16)', price: 11999, ramType: 'DDR5', watts: 10 },
  ],
  storage: [
    { id: 'nvme-1', name: '1 TB NVMe Gen4 SSD', price: 6999, watts: 8 },
    { id: 'nvme-2', name: '2 TB NVMe Gen4 SSD', price: 13499, watts: 9 },
    { id: 'sata-1', name: '1 TB SATA SSD', price: 5499, watts: 5 },
  ],
  psu: [
    { id: 'p450', name: '450 W 80+ Bronze', price: 3299, capacity: 450 },
    { id: 'p650', name: '650 W 80+ Gold', price: 6999, capacity: 650 },
    { id: 'p850', name: '850 W 80+ Gold', price: 10999, capacity: 850 },
  ],
  case: [
    { id: 'compact', name: 'Compact mATX airflow case', price: 4499, fits: ['mATX'], maxGpu: 310 },
    { id: 'mid', name: 'Mid-tower ATX airflow case', price: 6999, fits: ['mATX', 'ATX'], maxGpu: 380 },
  ],
};
