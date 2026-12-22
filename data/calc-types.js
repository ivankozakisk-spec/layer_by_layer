const calculatorTypes = {
  tile: {
    name: 'Плитка',
    fields: [
      { name: 'length', label: 'Довжина кімнати, м' },
      { name: 'width', label: 'Ширина кімнати, м' },
    ],
  },
  screed: {
    name: 'Стяжка',
    fields: [
      { name: 'length', label: 'Довжина кімнати, м' },
      { name: 'width', label: 'Ширина кімнати, м' },
      { name: 'thickness', label: 'Товщина стяжки, мм' },
    ],
  },
  paint: {
    name: 'Фарба',
    fields: [
      { name: 'length', label: 'Довжина кімнати, м' },
      { name: 'width', label: 'Ширина кімнати, м' },
      { name: 'height', label: 'Висота стін, м' },
      { name: 'openings', label: 'Вікна й двері, м²' },
      { name: 'layers', label: 'Кількість шарів' },
    ],
  },
};
