let tasks = [];
let editIndex = -1;

function renderTasks() {
  const filter = $("#filterTasks").val();
  $("#taskList").empty();

  let filteredTasks = tasks;
  if (filter !== "all") {
    if (filter === "completed") {
      filteredTasks = tasks.filter(t => t.completed);
    } else if (filter === "inprogress") {
      filteredTasks = tasks.filter(t => !t.completed);
    } else {
      filteredTasks = tasks.filter(t => t.priority === filter);
    }
  }

  if (filteredTasks.length === 0) {
    $("#taskList").append(`<div class="text-muted">No tasks found</div>`);
  }

  filteredTasks.forEach((task, index) => {
    $("#taskList").append(`
        <div class="card task-card mb-2" style="border-left: 10px solid ${task.color};">
          <div class="card-body">
            <h5 class="card-title">
              ${task.title} 

              <!-- Priority Badge -->
              <span class="badge rounded-pill bg-${task.priority === 'Low'
        ? 'success'
        : task.priority === 'Medium'
          ? 'warning text-dark'
          : 'danger'
      }">${task.priority}
              </span>

              <!-- Status Badge -->
              <span class="badge rounded-pill ${task.completed ? 'bg-success' : 'bg-secondary'}">
                ${task.completed ? 'Completed' : 'In Progress'}
              </span>
            </h5>

            <p class="card-text">${task.details}</p>
            <p><small>${task.time || ''}</small></p>

            <div>
              <button class="btn btn-success completeBtn" data-index="${index}">
                ${task.completed ? '<i class="bi bi-arrow-counterclockwise"></i>' : '<i class="bi bi-check2-square"></i>'}
              </button>
              <button class="btn btn-primary editBtn" data-index="${index}"><i class="bi bi-pencil-square"></i></button>
              <button class="btn btn-danger deleteBtn" data-index="${index}"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        </div>
       `);
  });
}

$(document).ready(function () {
  const body = $("body");
  const toggleBtn = $("#themeToggle");

  // detect initial theme
  let isDark = body.attr("data-bs-theme") === "dark";

  // set correct initial button state
  function updateToggleButton() {
    if (isDark) {
      toggleBtn.removeClass("btn-outline-dark").addClass("btn-outline-light");
      toggleBtn.html('<i class="bi bi-sun-fill"></i>');
    } else {
      toggleBtn.removeClass("btn-outline-light").addClass("btn-outline-dark");
      toggleBtn.html('<i class="bi bi-moon-fill"></i>');
    }
  }
  updateToggleButton(); // run once on load

  // toggle when clicked
  toggleBtn.click(function () {
    isDark = !isDark;
    body.attr("data-bs-theme", isDark ? "dark" : "light");
    updateToggleButton();
  });


  // default theme
  body.attr("data-bs-theme", "light");
  // Initial view
  $("#taskListSection").show();
  $("#addTaskSection").hide();

  $(".form-check-input").change(function () {
    // Uncheck all other checkboxes (behave like radio)
    $(".form-check-input").not(this).prop("checked", false);

    // Get selected value
    const value = $(this).val();
    console.log("Selected Priority:", value);

    // Update hidden field depending on form
    if ($(this).closest("form").attr("id") === "taskForm") {
      console.log("hello")
      $("#taskPriority").val(value);
      console.log($("#taskPriority").val())
    } else {
      $("#updatePriority").val(value);
    }
  });


  // Add task
  $("#taskForm").submit(function (e) {
    e.preventDefault();
    const task = {
      title: $("#taskTitle").val(),
      details: $("#taskDetails").val(),
      time: $("#taskTime").val(),
      priority: $("#taskPriority").val(),
      color: $("#taskColor").val(),
      completed: false
    };
    tasks.push(task);
    Swal.fire({
      title: 'Task Completed!',
      text: 'You have finished your task.',
      icon: 'success',
      background: document.body.getAttribute('data-bs-theme') === 'dark' ? '#2b2b2b' : '#fff',
      color: document.body.getAttribute('data-bs-theme') === 'dark' ? '#f1f1f1' : '#000',
      confirmButtonColor: document.body.getAttribute('data-bs-theme') === 'dark' ? '#667eea' : '#0d6efd'
    });
    console.log(task.priority)
    $("#taskForm")[0].reset();
    $("#taskPriority").val("Low");
    $("#addTaskSection").hide();
    $("#taskListSection").show();
    renderTasks();
  });

  // Show Add Task form
  $("#showAddTask").click(function () {
    $("#taskListSection").hide();
    $("#addTaskSection").show();
  });

  // Back to list
  $("#backToList").click(function () {
    $("#addTaskSection").hide();
    $("#taskListSection").show();
    renderTasks();
  });

  $("#backToListFromUpdate").click(function () {
    $("#updateTaskSection").hide();
    $("#taskListSection").show();
    renderTasks();
  });

  // Complete, Edit, Delete
  $(document).on("click", ".completeBtn", function () {
    const index = $(this).data("index");
    tasks[index].completed = !tasks[index].completed;
    renderTasks();
  });

  $(document).on("click", ".deleteBtn", function () {
    const index = $(this).data("index");
    Swal.fire({
      title: "Are you sure?",
      text: "This will delete the task permanently",
      icon: "warning",
      background: document.body.getAttribute('data-bs-theme') === 'dark' ? '#2b2b2b' : '#fff',
      color: document.body.getAttribute('data-bs-theme') === 'dark' ? '#f1f1f1' : '#000',
      confirmButtonColor: document.body.getAttribute('data-bs-theme') === 'dark' ? '#667eea' : '#0d6efd',
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!"
    }).then(result => {
      if (result.isConfirmed) {
        tasks.splice(index, 1);
        renderTasks();
        Swal.fire({
          title: "Deleted!",
          text: "Task removed.",
          icon: "success",
          background: document.body.getAttribute('data-bs-theme') === 'dark' ? '#2b2b2b' : '#fff',
          color: document.body.getAttribute('data-bs-theme') === 'dark' ? '#f1f1f1' : '#000',
          confirmButtonColor: document.body.getAttribute('data-bs-theme') === 'dark' ? '#667eea' : '#0d6efd'
        });
      }
    });
  });

  $(document).on("click", ".editBtn", function () {
    editIndex = $(this).data("index");
    const task = tasks[editIndex];
    $("#updateTitle").val(task.title);
    $("#updateDetails").val(task.details);
    $("#updateTime").val(task.time);
    $("#updatePriority").val(task.priority);
    $("#updateColor").val(task.color);

    $("#taskListSection").hide();
    $("#updateTaskSection").show();
  });

  // Update Task
  $("#updateForm").submit(function (e) {
    e.preventDefault();
    const task = tasks[editIndex];
    task.title = $("#updateTitle").val();
    task.details = $("#updateDetails").val();
    task.time = $("#updateTime").val();
    task.priority = $("#updatePriority").val();
    task.color = $("#updateColor").val();
    Swal.fire({
      title: "Updated!",
      text: "Task updated successfully.",
      icon: "success",
      background: document.body.getAttribute('data-bs-theme') === 'dark' ? '#2b2b2b' : '#fff',
      color: document.body.getAttribute('data-bs-theme') === 'dark' ? '#f1f1f1' : '#000',
      confirmButtonColor: document.body.getAttribute('data-bs-theme') === 'dark' ? '#667eea' : '#0d6efd'
    });
    $("#updateTaskSection").hide();
    $("#taskListSection").show();
    renderTasks();
  });

  // Filter tasks
  $("#filterTasks").change(function () {
    renderTasks();
  });

  renderTasks();
});
