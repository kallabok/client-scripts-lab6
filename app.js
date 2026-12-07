// Безопасная доска комментариев.
// Проверка полей формы, безопасный вывод пользовательского текста и аккуратное обновление DOM.
// Комментарии хранятся только в памяти страницы: после перезагрузки список пустой.

// Ограничения из задания. Длина считается после удаления пробелов по краям
const NAME_MIN = 2;
const NAME_MAX = 30;
const TEXT_MIN = 1;
const TEXT_MAX = 200;

let comments = []; // добавленные комментарии: { id, name, text, createdAt }
let nextId = 1;    // порядковый номер для следующего комментария

// ---------- Элементы страницы ----------

const form = document.getElementById('comment-form');
const nameInput = document.getElementById('name');
const textInput = document.getElementById('text');
const commentList = document.getElementById('comment-list');
const emptyMessage = document.getElementById('empty-message');
const counter = document.getElementById('counter');

// поле формы и место для его сообщения об ошибке
const fields = {
  name: { input: nameInput, error: document.getElementById('name-error') },
  text: { input: textInput, error: document.getElementById('text-error') }
};

// ---------- Проверка данных ----------

// Длина в символах Unicode: эмодзи считается за один символ, а не за два
function countChars(value) {
  return Array.from(value).length;
}

// Возвращает объект с текстами ошибок, ключ - имя поля. Пустой объект - ошибок нет
function validateComment(name, text) {
  const errors = {};
  const nameLength = countChars(name);
  const textLength = countChars(text);

  if (nameLength === 0) {
    errors.name = `Введите имя: от ${NAME_MIN} до ${NAME_MAX} символов.`;
  } else if (nameLength < NAME_MIN) {
    errors.name = `Имя слишком короткое: минимум ${NAME_MIN} символа.`;
  } else if (nameLength > NAME_MAX) {
    errors.name = `Имя слишком длинное: максимум ${NAME_MAX} символов (сейчас ${nameLength}).`;
  }

  if (textLength < TEXT_MIN) {
    errors.text = `Введите комментарий: от ${TEXT_MIN} до ${TEXT_MAX} символов.`;
  } else if (textLength > TEXT_MAX) {
    errors.text = `Комментарий слишком длинный: максимум ${TEXT_MAX} символов (сейчас ${textLength}).`;
  }

  return errors;
}

function showFieldError(field, message) {
  field.error.textContent = message;
  field.input.classList.add('invalid');
  field.input.setAttribute('aria-invalid', 'true');
}

function clearFieldError(field) {
  field.error.textContent = '';
  field.input.classList.remove('invalid');
  field.input.removeAttribute('aria-invalid');
}

// ---------- Вывод комментариев ----------

// 1733576709000 -> "07.12.2026, 14:05:09"
function formatTime(timestamp) {
  return new Date(timestamp).toLocaleString('ru-RU');
}

// Собирает элемент комментария. Имя и текст пользователя попадают на страницу только через textContent,
// поэтому теги в них не разбираются как HTML и показываются обычным текстом
function createCommentItem(comment) {
  const item = document.createElement('li');
  item.className = 'comment';

  const header = document.createElement('div');
  header.className = 'comment-header';

  const number = document.createElement('span');
  number.className = 'comment-number';
  number.textContent = `№ ${comment.id}`;

  const author = document.createElement('strong');
  author.className = 'comment-author';
  author.textContent = comment.name;

  const time = document.createElement('time');
  time.className = 'comment-time';
  time.dateTime = new Date(comment.createdAt).toISOString();
  time.textContent = formatTime(comment.createdAt);

  header.append(number, author, time);

  const body = document.createElement('p');
  body.className = 'comment-text';
  body.textContent = comment.text;

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'btn btn-delete';
  deleteButton.textContent = 'Удалить';
  deleteButton.setAttribute('aria-label', `Удалить комментарий № ${comment.id}`);
  deleteButton.addEventListener('click', () => deleteComment(comment.id, item));

  item.append(header, body, deleteButton);
  return item;
}

// Счётчик и сообщение о пустом списке зависят только от массива комментариев
function updateSummary() {
  counter.textContent = comments.length;
  emptyMessage.hidden = comments.length > 0;
}

// ---------- Добавление и удаление ----------

// В DOM добавляется только новый элемент, остальные комментарии не перерисовываются
function addComment(name, text) {
  const comment = { id: nextId++, name: name, text: text, createdAt: Date.now() };
  comments.push(comment);
  commentList.appendChild(createCommentItem(comment));
  updateSummary();
}

// Из DOM удаляется только элемент выбранного комментария
function deleteComment(id, item) {
  comments = comments.filter((comment) => comment.id !== id);
  item.remove();
  updateSummary();
}

// ---------- Обработчики событий ----------

function handleSubmit(event) {
  event.preventDefault(); // страница не должна перезагружаться

  const name = nameInput.value.trim();
  const text = textInput.value.trim();
  const errors = validateComment(name, text);
  const invalidFields = Object.keys(errors);

  // сначала убираем старые сообщения, потом показываем актуальные
  Object.values(fields).forEach(clearFieldError);

  if (invalidFields.length > 0) {
    invalidFields.forEach((key) => showFieldError(fields[key], errors[key]));
    fields[invalidFields[0]].input.focus();
    return;
  }

  addComment(name, text);
  form.reset();
  nameInput.focus();
}

form.addEventListener('submit', handleSubmit);

// когда пользователь начинает исправлять поле, его сообщение об ошибке убирается
Object.values(fields).forEach((field) => {
  field.input.addEventListener('input', () => clearFieldError(field));
});

updateSummary();
