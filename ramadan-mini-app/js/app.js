// Заранее готовый список случайных дел
const RANDOM_DEEDS_POOL = [
    'Прочитать 5 страниц Корана',
    'Помочь родителям по дому',
    'Улыбнуться прохожему',
    'Позвонить родственнику, с которым давно не общался',
    'Сделать дуа за друга',
    'Покормить бездомное животное',
    'Убрать мусор на улице',
    'Сказать доброе слово коллеге или однокласснику',
    'Пожертвовать небольшую сумму (Садака)',
    'Прочитать утренние или вечерние азкары',
    'Приготовить ифтар для кого-то',
    'Сдержать гнев в сложной ситуации',
    'Изучить один новый аят с тафсиром',
    'Поделиться полезным исламским постом',
    'Простить того, кто обидел',
];


// DOM элементы
const deedsList = document.querySelector('#deeds-list');
const deedForm = document.querySelector('#deed-form');
const inputDeed = document.querySelector('#input-deed');
const btnRandom = document.querySelector('#btn-random');

const deeds =[];

if (localStorage.getItem('deeds')) {
    const deedsFromLS = JSON.parse(localStorage.getItem('deeds'));
    deeds.push(...deedsFromLS);
    deeds.forEach((d) => {
        renderDeedHTML(d);
    });
}


// Добавление случайных дел из списка
btnRandom.addEventListener('click', () => {
    const randomIndex = Math.floor(Math.random() * RANDOM_DEEDS_POOL.length);
    const randomDeedText = RANDOM_DEEDS_POOL[randomIndex];
    const deed = {
        id: crypto.randomUUID(),
        text: randomDeedText,
        isCompleted: false,
    };
    deeds.push(deed)
    localStorage.setItem()

    renderDeedHTML(deed);
});

// Добавление дел
deedForm.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const deedText = inputDeed.value;
    if (deedText.trim() === '') {
        return;
    }

    const deed = {
        id: crypto.randomUUID(),
        text: deedText,
        isCompleted: false,
    };

    renderDeedHTML(deed);
    inputDeed.value = '';
    inputDeed.focus();
});

// Изменение дел
deedsList.addEventListener('click', (event) => {
    if (event.target.dataset.action !== 'edit') {
        return;
    }

    const moveCaretToEnd = (target) => {
        const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(target);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
        target.focus();
        range.detach();
    };

    const parentCard = event.target.closest('.deed-card');
    const cardText = parentCard.querySelector('span');
    cardText.setAttribute('contenteditable', true);
    cardText.classList.add('bg-white', 'p-2');
    moveCaretToEnd(cardText);

    cardText.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.target.removeAttribute('contenteditable');
            cardText.classList.remove('bg-white', 'p-2');
        }
    });
});

// Удаление дел
deedsList.addEventListener('click', (event) => {
    if (event.target.dataset.action !== 'delete') {
        return;
    }

    const parentCard = event.target.closest('.deed-card');
    parentCard.remove();

    let deedIndex = deeds.findIndex((d) => d.id === deedId);
    const deedId = parentCard.id;
    deeds.splice(deedIndex, 1);
    localStorage.setItem('deeds', JSON.stringify(deeds));
    console.log(deeds);
    
});

// Пометить завершенным или незавершенным
deedsList.addEventListener('click', (event) => {
    const parent = event.target.closest('[data-action]');
    if (parent.dataset.action !== 'toggle') {
        return;
    }

    const svgIcon = parent.querySelector('svg');
    // Иконка скрыта если дело не завершен
    if (svgIcon.classList.contains('hidden')) {
        // Логика в обращение в завершшенное состояние
        svgIcon.classList.replace('hidden', 'block');
        const svgParent = svgIcon.closest('div');
        svgParent.classList.replace('bg-transparent', 'bg-emerald-500');
        const card = svgParent.closest('.deed-card');
        card.dataset.status = 'completed';
        card.classList.replace('bg-white', 'bg-gray-100');
        const cardText = svgParent.nextElementSibling;
        cardText.classList.replace('text-gray-800', 'text-gray-400');
        cardText.classList.add('line-through');
    } else {
        // Логика в обращение в незавершшенное состояние
        svgIcon.classList.replace('block', 'hidden');
        const svgParent = svgIcon.closest('div');
        svgParent.classList.replace('bg-emerald-500', 'bg-transparent');
        const card = svgParent.closest('.deed-card');
        card.dataset.status = 'incompleted';
        card.classList.replace('bg-gray-100', 'bg-white');
        const cardText = svgParent.nextElementSibling;
        cardText.classList.replace('text-gray-400', 'text-gray-800');
        cardText.classList.remove('line-through');
    }
});

// Обновление прогресс-бара
const progressBar = document.querySelector('#progress-bar');
const progressText = document.querySelector('#progress-text');

let progressUpdateTimeout = null;
function updateProgress() {
    // Ограничение частоты вызовов для предотвращения лишних вычислений при множественных изменениях
    if (progressUpdateTimeout) clearTimeout(progressUpdateTimeout);
    progressUpdateTimeout = setTimeout(() => {
        const cards = Array.from(deedsList.querySelectorAll('.deed-card'));
        const total = cards.length;
        const completed = cards.filter((c) => c.dataset.status === 'completed').length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

        progressBar.style.width = percent + '%';
        progressText.textContent = `Выполнено ${completed}/${total}`;
    }, 50);
}

// Наблюдатель за изменениями в списке (добавление/удаление/смена статуса)
// updateProgress будет запускаться каждый раз, когда что-то изменится.
const observer = new MutationObserver(updateProgress);
// Настройка слежки: Метод .observe() указывает, за чем именно нужно следить и какие изменения нас интересуют.
observer.observe(deedsList, {
    // Наблюдатель сработает, если в список добавят новые элементы или удалят старые ➕/➖.
    childList: true,
    // Слежка идет не только за самим списком, но и за всеми вложенными в него элементами на любом уровне глубины 🗂️.
    subtree: true,
    // Мы реагируем на изменение атрибутов элементов (например, если у тега изменится класс или ID).
    attributes: true,
    // Нас не интересуют все атрибуты, а только конкретный — data-status. Если изменится что-то другое (например, class), функция updateProgress не вызовется 🎯.
    attributeFilter: ['data-status'],
});

// Первичная инициализация прогресса
updateProgress();

// Вспомагательная функция: отрисовщик дел
function renderDeedHTML(deed) {
    const deedCardClass = deed.isCompleted ? 'bg-gray-100' : 'bg-white';
    const deedCardTextClass = deed.isCompleted ? 'line-through text-gray-400' : 'text-gray-800';
    const deedCardCompletedClass = deed.isCompleted ? 'bg-emerald-500' : 'bg-transparent';
    const deedCardCompletedSVGClass = deed.isCompleted ? 'block' : 'hidden';

    const deedHTML = `
        <div id="${deed.id}" data-status="${deed.isCompleted ? 'completed' : 'incompleted'}"
          class="deed-card group flex items-center justify-between p-4 mb-3 rounded-xl shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md animate-fade-in-up ${deedCardClass}">
          <div class="flex items-center gap-3 flex-1 cursor-pointer" data-action="toggle">
            <div
              class="relative shrink-0 flex items-center justify-center w-6 h-6 rounded-full border-2 border-emerald-500 transition-colors ${deedCardCompletedClass}">
              <svg class="w-3.5 h-3.5 text-white ${deedCardCompletedSVGClass}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <span class="deed-text text-lg font-medium transition-all ${deedCardTextClass}">${deed.text}</span>
          </div>
          <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button class="p-2 text-blue-400 hover:text-blue-600 focus:outline-none" data-action="edit">
              <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z">
                </path>
              </svg>
            </button>
            <button class="p-2 text-red-400 hover:text-red-600 focus:outline-none" data-action="delete">
              <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                </path>
              </svg>
            </button>
          </div>
        </div>
    `;
    deedsList.insertAdjacentHTML('beforeend', deedHTML);
}
