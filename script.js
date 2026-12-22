const page = document.documentElement;

const workTabs = document.querySelector('#workTabs');
const stageList = document.querySelector('#stageList');
const stageProgress = document.querySelector('#stageProgress');
const resetStagesButton = document.querySelector('#resetStages');

const repairList = document.querySelector('#repairList');
const repairProgress = document.querySelector('#repairProgress');
const repairCount = document.querySelector('#repairCount');
const resetRepairButton = document.querySelector('#repairReset');

const calculatorTabs = document.querySelector('#calcTabs');
const calculatorInputs = document.querySelector('#calcInputs');
const calculatorResults = document.querySelector('#calcResults');
const printButton = document.querySelector('#printButton');

const roomTabs = document.querySelector('#roomTabs');
const styleTabs = document.querySelector('#styleTabs');
const interiorView = document.querySelector('#interiorView');
const paletteBox = document.querySelector('#palette');
const styleNote = document.querySelector('#styleNote');
const materialList = document.querySelector('#materialList');

const themeButton = document.querySelector('#themeToggle');
const menuButton = document.querySelector('#menuButton');
const mainNav = document.querySelector('#mainNav');

const nameInput = document.querySelector('#nameInput');
const phoneInput = document.querySelector('#phoneInput');
const emailInput = document.querySelector('#emailInput');
const nameError = document.querySelector('#nameError');
const phoneError = document.querySelector('#phoneError');
const emailError = document.querySelector('#emailError');
const formMessage = document.querySelector('#formMessage');
const sendButton = document.querySelector('#sendButton');

function showTabs(tabsBox, items, activeKey) {
  let html = '';
  for (const key in items) {
    let className = '';
    if (key === activeKey) {
      className = 'active';
    }
    html += `<button class="${className}" data-key="${key}">${items[key].name}</button>`;
  }
  tabsBox.innerHTML = html;
}

function showProgress(progressBar, doneCount, totalCount) {
  const percent = (doneCount / totalCount) * 100;
  progressBar.style.width = percent + '%';
}

function saveToStorage(name, value) {
  try {
    localStorage.setItem(name, JSON.stringify(value));
  } catch (error) {}
}

function loadFromStorage(name) {
  try {
    return JSON.parse(localStorage.getItem(name));
  } catch (error) {
    return null;
  }
}

let currentWork = 'tile';
let openedStage = -1;

function showWork() {
  showTabs(workTabs, workTypes, currentWork);

  const stages = workTypes[currentWork].stages;
  let html = '';
  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];

    let className = 'stage';
    if (i <= openedStage) {
      className += ' done';
    }
    if (i === openedStage) {
      className += ' open';
    }

    html += `
      <button class="${className}" data-index="${i}">
        ${i + 1}. ${stage.title}
        <div class="stage-details">
          ${stage.what}<br>
          <b>Матеріали:</b> ${stage.materials}<br>
          <b>Час:</b> ${stage.time}<br>
          <b>Типова помилка:</b> ${stage.mistake}
        </div>
      </button>`;
  }
  stageList.innerHTML = html;

  showProgress(stageProgress, openedStage + 1, stages.length);
}

function startStagesAgain() {
  openedStage = -1;
  showWork();
}

function onWorkTabClick(event) {
  const key = event.target.dataset.key;
  if (!key) {
    return;
  }
  currentWork = key;
  startStagesAgain();
}

function onStageClick(event) {
  const stageButton = event.target.closest('.stage');
  if (!stageButton) {
    return;
  }
  openedStage = Number(stageButton.dataset.index);
  showWork();
}

workTabs.addEventListener('click', onWorkTabClick);
stageList.addEventListener('click', onStageClick);
resetStagesButton.addEventListener('click', startStagesAgain);

let doneRepairSteps = loadFromStorage('doneRepairSteps');
if (!doneRepairSteps) {
  doneRepairSteps = [];
}

function showRepairPlan() {
  let html = '';
  let doneCount = 0;

  for (let i = 0; i < repairSteps.length; i++) {
    const step = repairSteps[i];

    let checked = '';
    if (doneRepairSteps[i]) {
      checked = 'checked';
      doneCount++;
    }

    html += `
      <label class="repair-step">
        <input type="checkbox" data-index="${i}" ${checked}>
        <span>
          <b>${i + 1}. ${step.title}</b>
          <small>${step.duration}</small>
        </span>
      </label>`;
  }
  repairList.innerHTML = html;

  showProgress(repairProgress, doneCount, repairSteps.length);
  repairCount.textContent = `Виконано ${doneCount} із ${repairSteps.length}`;
}

function onRepairStepChange(event) {
  const index = Number(event.target.dataset.index);
  doneRepairSteps[index] = event.target.checked;
  saveToStorage('doneRepairSteps', doneRepairSteps);
  showRepairPlan();
}

function resetRepairPlan() {
  doneRepairSteps = [];
  saveToStorage('doneRepairSteps', doneRepairSteps);
  showRepairPlan();
}

repairList.addEventListener('change', onRepairStepChange);
resetRepairButton.addEventListener('click', resetRepairPlan);

let currentCalculator = 'tile';
const calculatorValues = { length: 3, width: 2, thickness: 50, height: 2.7, openings: 3, layers: 2 };
const userPrices = {};

function formatMoney(number) {
  return Math.round(number).toLocaleString('uk-UA');
}

function formatAmount(number) {
  if (Number.isInteger(number)) {
    return String(number);
  }
  return number.toFixed(1).replace('.', ',');
}

function getMaterials() {
  const area = calculatorValues.length * calculatorValues.width;
  const perimeter = 2 * (calculatorValues.length + calculatorValues.width);

  if (currentCalculator === 'tile') {
    return [
      { name: 'Площа', amount: area, unit: 'м²' },
      { name: 'Периметр', amount: perimeter, unit: 'м' },
      { name: 'Плитка (запас 10%)', amount: area * 1.1, unit: 'м²', price: 450 },
      { name: 'Ґрунтовка', amount: area * 0.2, unit: 'л', price: 40 },
      { name: 'Гідроізоляція (2 шари)', amount: area * 1.5, unit: 'кг', price: 70 },
      { name: 'Стрічка в кути', amount: perimeter, unit: 'м', price: 25 },
      { name: 'Плиточний клей', amount: area * 4.5, unit: 'кг', price: 12 },
      { name: 'Затирка', amount: area * 0.5, unit: 'кг', price: 60 },
    ];
  }

  if (currentCalculator === 'screed') {
    const thickness = calculatorValues.thickness;
    const mixKg = ((area * thickness) / 10) * 20;
    return [
      { name: 'Площа', amount: area, unit: 'м²' },
      { name: 'Об’єм стяжки', amount: (area * thickness) / 1000, unit: 'м³' },
      { name: 'Суха суміш (≈ 20 кг на 1 м² на 1 см)', amount: mixKg, unit: 'кг', price: 5 },
      { name: 'Мішків по 25 кг', amount: Math.ceil(mixKg / 25), unit: 'шт' },
      { name: 'Ґрунтовка', amount: area * 0.2, unit: 'л', price: 40 },
      { name: 'Демпферна стрічка', amount: perimeter, unit: 'м', price: 12 },
      { name: 'Маячковий профіль', amount: area / 1.2, unit: 'м', price: 20 },
      { name: 'Плівка для догляду', amount: area * 1.1, unit: 'м²', price: 15 },
    ];
  }

  let wallArea = perimeter * calculatorValues.height - calculatorValues.openings;
  if (wallArea < 0) {
    wallArea = 0;
  }
  const paintLiters = wallArea * 0.12 * calculatorValues.layers * 1.1;
  return [
    { name: 'Площа стін', amount: wallArea, unit: 'м²' },
    { name: 'Ґрунтовка', amount: wallArea * 0.15, unit: 'л', price: 40 },
    { name: 'Шпаклівка фінішна', amount: wallArea, unit: 'кг', price: 18 },
    { name: 'Фарба (з запасом 10%)', amount: paintLiters, unit: 'л', price: 220 },
    { name: 'Банок по 2,5 л', amount: Math.ceil(paintLiters / 2.5), unit: 'шт' },
    { name: 'Малярна стрічка', amount: perimeter, unit: 'м', price: 5 },
  ];
}

function showCalculator() {
  showTabs(calculatorTabs, calculatorTypes, currentCalculator);

  const fields = calculatorTypes[currentCalculator].fields;
  let html = '';
  for (const field of fields) {
    html += `
      <label>
        ${field.label}
        <input type="number" min="0" step="0.1" data-field="${field.name}" value="${calculatorValues[field.name]}">
      </label>`;
  }
  calculatorInputs.innerHTML = html;

  showMaterials();
}

function showMaterials() {
  if (calculatorValues.length <= 0 || calculatorValues.width <= 0) {
    calculatorResults.innerHTML = '<p>Введи розміри кімнати.</p>';
    return;
  }

  const materials = getMaterials();
  let rows = '';
  for (const material of materials) {
    let priceCell = '';
    if (material.price !== undefined) {
      const priceKey = currentCalculator + material.name;
      let price = material.price;
      if (userPrices[priceKey] !== undefined) {
        price = userPrices[priceKey];
      }
      priceCell = `<input class="price-input" type="number" min="0" data-key="${priceKey}" data-amount="${material.amount}" value="${price}">`;
    }

    rows += `
      <tr>
        <td>${material.name}</td>
        <td>${formatAmount(material.amount)} ${material.unit}</td>
        <td>${priceCell}</td>
        <td class="row-sum"></td>
      </tr>`;
  }

  calculatorResults.innerHTML = `
    <table class="calc-table">
      <thead>
        <tr><th>Матеріал</th><th>К-сть</th><th>Ціна за од., грн</th><th>Сума, грн</th></tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><td colspan="3">Разом (орієнтовно)</td><td id="totalCell"></td></tr>
      </tfoot>
    </table>`;

  showTotal();
}

function showTotal() {
  const priceInputs = calculatorResults.querySelectorAll('.price-input');
  let total = 0;

  for (const priceInput of priceInputs) {
    const sum = Number(priceInput.dataset.amount) * Number(priceInput.value);
    total += sum;

    const row = priceInput.closest('tr');
    row.querySelector('.row-sum').textContent = formatMoney(sum);
  }

  document.querySelector('#totalCell').textContent = formatMoney(total) + ' грн';
}

function onCalculatorTabClick(event) {
  const key = event.target.dataset.key;
  if (!key) {
    return;
  }
  currentCalculator = key;
  showCalculator();
}

function onSizeChange(event) {
  const fieldName = event.target.dataset.field;
  calculatorValues[fieldName] = Number(event.target.value);
  showMaterials();
}

function onPriceChange(event) {
  const priceKey = event.target.dataset.key;
  if (!priceKey) {
    return;
  }
  userPrices[priceKey] = Number(event.target.value);
  showTotal();
}

calculatorTabs.addEventListener('click', onCalculatorTabClick);
calculatorInputs.addEventListener('input', onSizeChange);
calculatorResults.addEventListener('input', onPriceChange);

function printPage() {
  window.print();
}

const isPageInsideFrame = window.self !== window.top;
if (!isPageInsideFrame) {
  printButton.hidden = false;
  printButton.addEventListener('click', printPage);
}

let currentRoom = 'living';
let currentStyle = 'loft';

function findInterior(room, style) {
  for (const interior of interiors) {
    if (interior.room === room && interior.style === style) {
      return interior;
    }
  }
}

function showInterior() {
  showTabs(roomTabs, interiorRooms, currentRoom);
  showTabs(styleTabs, interiorStyles, currentStyle);

  const interior = findInterior(currentRoom, currentStyle);

  interiorView.innerHTML = `
    <figure>
      <img class="interior-image" src="${interior.plan}" alt="Креслення">
      <figcaption>Креслення зі знімка: ${interior.size}, вид зверху</figcaption>
    </figure>
    <figure>
      <img class="interior-image" src="${interior.photo}" alt="${interior.title}">
      <figcaption>Реальне фото: ${interior.title.toLowerCase()}</figcaption>
    </figure>`;

  let colorsHtml = '';
  for (const color of interior.palette) {
    colorsHtml += `<i style="background: ${color.color}" title="${color.name} ${color.color}"></i>`;
  }
  paletteBox.innerHTML = colorsHtml;

  styleNote.textContent = interiorStyles[currentStyle].description;

  let materialsHtml = '';
  for (const material of interior.materials) {
    materialsHtml += `<li>${material}</li>`;
  }
  materialList.innerHTML = materialsHtml;
}

function onRoomTabClick(event) {
  const key = event.target.dataset.key;
  if (!key) {
    return;
  }
  currentRoom = key;
  showInterior();
}

function onStyleTabClick(event) {
  const key = event.target.dataset.key;
  if (!key) {
    return;
  }
  currentStyle = key;
  showInterior();
}

roomTabs.addEventListener('click', onRoomTabClick);
styleTabs.addEventListener('click', onStyleTabClick);

let currentTheme = loadFromStorage('theme');
if (!currentTheme) {
  const systemIsDark = matchMedia('(prefers-color-scheme: dark)').matches;
  if (systemIsDark) {
    currentTheme = 'dark';
  } else {
    currentTheme = 'light';
  }
}

function showTheme() {
  page.dataset.theme = currentTheme;
  if (currentTheme === 'dark') {
    themeButton.textContent = '☀';
  } else {
    themeButton.textContent = '☾';
  }
}

function switchTheme() {
  if (currentTheme === 'dark') {
    currentTheme = 'light';
  } else {
    currentTheme = 'dark';
  }
  saveToStorage('theme', currentTheme);
  showTheme();
}

themeButton.addEventListener('click', switchTheme);

function toggleMenu() {
  mainNav.classList.toggle('open');
}

function closeMenu() {
  mainNav.classList.remove('open');
}

menuButton.addEventListener('click', toggleMenu);
mainNav.addEventListener('click', closeMenu);

function checkForm() {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.replace(/[\s()-]/g, '');
  const email = emailInput.value.trim();

  const isNameCorrect = name.length >= 2;
  const isPhoneCorrect = /^\+?\d{10,13}$/.test(phone);
  const isEmailCorrect = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  nameError.textContent = '';
  phoneError.textContent = '';
  emailError.textContent = '';
  formMessage.textContent = '';

  if (!isNameCorrect) {
    nameError.textContent = 'Введи ім’я (мінімум 2 літери).';
  }
  if (!isPhoneCorrect) {
    phoneError.textContent = 'Введи телефон: 10–13 цифр.';
  }
  if (!isEmailCorrect) {
    emailError.textContent = 'Введи коректну пошту, наприклад name@example.com.';
  }

  if (isNameCorrect && isPhoneCorrect && isEmailCorrect) {
    formMessage.textContent = `Дякуємо, ${name}!`;
  }
}

sendButton.addEventListener('click', checkForm);

showWork();
showRepairPlan();
showCalculator();
showInterior();
showTheme();
