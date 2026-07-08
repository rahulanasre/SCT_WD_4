const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editId = null;

addBtn.addEventListener("click", addTask);
searchInput.addEventListener("input", renderTasks);
filterSelect.addEventListener("change", renderTasks);

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
  const taskText = taskInput.value.trim();
  const taskDate = dateInput.value;

  if (taskText === "") {
    alert("Please enter a task.");
    return;
  }

  if (editId !== null) {
    tasks = tasks.map((task) => {
      if (task.id === editId) {
        return {
          ...task,
          text: taskText,
          date: taskDate
        };
      }
      return task;
    });

    editId = null;
    addBtn.innerText = "Add Task";
  } else {
    const newTask = {
      id: Date.now(),
      text: taskText,
      date: taskDate,
      completed: false
    };

    tasks.push(newTask);
  }

  taskInput.value = "";
  dateInput.value = "";

  saveTasks();
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();
  const filterValue = filterSelect.value;

  let filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.text.toLowerCase().includes(searchText);

    const matchesFilter =
      filterValue === "all" ||
      (filterValue === "completed" && task.completed) ||
      (filterValue === "pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";

    if (task.completed) {
      li.classList.add("completed");
    }

    li.innerHTML = `
      <div class="task-info">
        <div class="task-title">${task.text}</div>
        <div class="task-date">${formatDate(task.date)}</div>
      </div>

      <div class="actions">
        <button class="complete-btn" onclick="toggleComplete(${task.id})">
          ${task.completed ? "Undo" : "Done"}
        </button>

        <button class="edit-btn" onclick="editTask(${task.id})">
          Edit
        </button>

        <button class="delete-btn" onclick="deleteTask(${task.id})">
          Delete
        </button>
      </div>
    `;

    taskList.appendChild(li);
  });

  updateCounter();
}

function toggleComplete(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return {
        ...task,
        completed: !task.completed
      };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find((task) => task.id === id);

  taskInput.value = task.text;
  dateInput.value = task.date;

  editId = id;
  addBtn.innerText = "Update Task";
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);

  if (editId === id) {
    editId = null;
    addBtn.innerText = "Add Task";
    taskInput.value = "";
    dateInput.value = "";
  }

  saveTasks();
  renderTasks();
}

function updateCounter() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  totalTasks.innerText = "Total: " + total;
  completedTasks.innerText = "Completed: " + completed;
  pendingTasks.innerText = "Pending: " + pending;
}

function formatDate(dateValue) {
  if (!dateValue) {
    return "No date/time set";
  }

  const date = new Date(dateValue);
  return date.toLocaleString();
}

renderTasks();