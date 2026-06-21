const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const tagSelect = document.getElementById('tag-select');
const taskList = document.getElementById('task-list');
const countTotal = document.getElementById('count-total');
const countFocus = document.getElementById('count-focus');
const countRemaining = document.getElementById('count-remaining');
const filterButtons = document.querySelectorAll('[data-filter]');

let tasks = JSON.parse(localStorage.getItem('nordicTasks') || '[]');
let activeFilter = 'all';

function saveTasks() {
  localStorage.setItem('nordicTasks', JSON.stringify(tasks));
}

function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = 'task-card';

  const info = document.createElement('div');
  info.className = 'task-info';

  const title = document.createElement('p');
  title.className = `task-title ${task.done ? 'completed' : ''}`;
  title.textContent = task.text;
  info.appendChild(title);

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const tag = document.createElement('span');
  tag.className = `tag-pill ${task.tag}`;
  tag.textContent = task.tag === 'calm' ? 'Sakin' : task.tag === 'crisp' ? 'Taze' : task.tag === 'bright' ? 'Aydın' : 'Sıcak';
  meta.appendChild(tag);

  const time = document.createElement('span');
  time.textContent = task.focus ? 'Odaklanan' : task.done ? 'Tamamlandı' : 'Beklemede';
  meta.appendChild(time);
  info.appendChild(meta);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const doneButton = document.createElement('button');
  doneButton.className = 'action-button';
  doneButton.title = 'Tamamlandı olarak işaretle';
  doneButton.textContent = task.done ? '✓' : '○';
  doneButton.addEventListener('click', () => {
    task.done = !task.done;
    if (task.done) task.focus = false;
    saveTasks();
    renderTasks();
  });

  const focusButton = document.createElement('button');
  focusButton.className = `action-button ${task.focus ? 'focused' : ''}`;
  focusButton.title = 'Odaklanma görevi yap';
  focusButton.textContent = '★';
  focusButton.addEventListener('click', () => {
    task.focus = !task.focus;
    if (task.focus) task.done = false;
    saveTasks();
    renderTasks();
  });

  const removeButton = document.createElement('button');
  removeButton.className = 'action-button';
  removeButton.title = 'Sil';
  removeButton.textContent = '🗑';
  removeButton.addEventListener('click', () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    saveTasks();
    renderTasks();
  });

  actions.append(doneButton, focusButton, removeButton);
  card.append(info, actions);
  return card;
}

function renderTasks() {
  taskList.innerHTML = '';
  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'focus') return task.focus && !task.done;
    if (activeFilter === 'done') return task.done;
    return true;
  });

  if (visibleTasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Yeni bir görev ekleyerek, listenin akışını başlatabilirsin.';
    taskList.appendChild(empty);
  } else {
    visibleTasks.forEach((task) => taskList.appendChild(createTaskCard(task)));
  }

  countTotal.textContent = tasks.length;
  countFocus.textContent = tasks.filter((task) => task.focus && !task.done).length;
  countRemaining.textContent = tasks.filter((task) => !task.done).length;

  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === activeFilter);
  });
}

function addTask(text, tag) {
  if (!text.trim()) return;
  tasks.unshift({
    id: Date.now(),
    text: text.trim(),
    tag,
    done: false,
    focus: false,
  });
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value, tagSelect.value);
  taskInput.value = '';
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    renderTasks();
  });
});

renderTasks();
