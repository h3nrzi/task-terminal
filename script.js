let tasks = []; // each { id, text, completed }  (id is just a timestamp, not used by commands)

// DOM elements
const terminalContent = document.getElementById("terminalContent");
const cmdInput = document.getElementById("cmdInput");

// Helper: add a line to terminal
function addLine(text, isError = false, isSpecial = false) {
  const lineDiv = document.createElement("div");
  lineDiv.className = "line";
  if (isError) lineDiv.style.color = "#ff8580";
  else if (isSpecial) lineDiv.style.color = "#a5d6ff";
  else lineDiv.style.color = "#cdd9f4";
  lineDiv.innerHTML = text;
  terminalContent.appendChild(lineDiv);
  terminalContent.scrollTop = terminalContent.scrollHeight;
}

// Show help with perfect alignment
function showHelp() {
  addLine("📖 Available commands:", false, true);

  // Helper to pad strings to a fixed column width
  const pad = (str, width) => str + " ".repeat(Math.max(1, width - str.length));

  addLine(pad("  help", 50) + "Show this help");
  addLine(
    pad('  add "task description"', 50) + "Add a new task (use double quotes)",
  );
  addLine("  " + " ".repeat(55) + 'Example: add "Write documentation"');
  addLine(pad("  list", 50) + "List all tasks with IDs");
  addLine(pad("  done <task-id>", 59) + "Mark a task as completed");
  addLine("  " + " ".repeat(55) + "Example: done 2");
  addLine(pad("  undone <task-id>", 59) + "Mark a task as not completed");
  addLine("  " + " ".repeat(55) + "Example: undone 3");
  addLine(pad("  del <task-id>", 59) + "Delete a task permanently");
  addLine("  " + " ".repeat(55) + "Example: del 1");
  addLine(pad("  clear", 50) + "Clear terminal screen");
  addLine("—————————————————————————");
}

// Render task list (shows 1‑based index)
function renderList() {
  if (tasks.length === 0) {
    addLine('📭 No tasks. Add one with add "your task"');
    return;
  }
  addLine("📋 Task list:", false, true);
  tasks.forEach((task, idx) => {
    const status = task.completed ? "✅" : "⭕";
    addLine(`  ${idx + 1}. [${status}] ${escapeHtml(task.text)}`);
  });
}

// Escape HTML for safety
function escapeHtml(str) {
  return str.replace(/[&<>]/g, function (m) {
    if (m === "&") return "&amp;";
    if (m === "<") return "&lt;";
    if (m === ">") return "&gt;";
    return m;
  });
}

// Add new task
function addTask(taskText) {
  const trimmed = taskText.trim();
  if (trimmed === "") {
    addLine("❌ Task text cannot be empty.", true);
    return false;
  }
  const newTask = {
    id: Date.now(),
    text: trimmed,
    completed: false,
  };
  tasks.push(newTask);
  saveToLocal();
  addLine(`✅ Task "${trimmed}" added (now ${tasks.length} total)`);
  return true;
}

// Mark task as done (using 1‑based index)
function markDone(index) {
  if (index < 1 || index > tasks.length) {
    addLine(
      `❌ Invalid task number ${index}. Use 'list' to see valid numbers.`,
      true,
    );
    return;
  }
  const task = tasks[index - 1];
  if (task.completed) {
    addLine(`⚠️ Task "${task.text}" is already completed.`, true);
    return;
  }
  task.completed = true;
  saveToLocal();
  addLine(`✅ Task "${task.text}" marked as done.`);
}

// Mark task as undone (using 1‑based index)
function markUndone(index) {
  if (index < 1 || index > tasks.length) {
    addLine(
      `❌ Invalid task number ${index}. Use 'list' to see valid numbers.`,
      true,
    );
    return;
  }
  const task = tasks[index - 1];
  if (!task.completed) {
    addLine(`⚠️ Task "${task.text}" is not completed yet.`, true);
    return;
  }
  task.completed = false;
  saveToLocal();
  addLine(`🔄 Task "${task.text}" marked as not done.`);
}

// Delete task (using 1‑based index)
function deleteTask(index) {
  if (index < 1 || index > tasks.length) {
    addLine(
      `❌ Invalid task number ${index}. Use 'list' to see valid numbers.`,
      true,
    );
    return;
  }
  const removed = tasks.splice(index - 1, 1)[0];
  saveToLocal();
  addLine(`🗑️ Task "${removed.text}" deleted.`);
}

// Clear terminal screen
function clearScreen() {
  terminalContent.innerHTML = "";
  addLine("Terminal cleared.", false, true);
  addLine("Type 'help' for commands.");
}

// Save to localStorage
function saveToLocal() {
  localStorage.setItem("terminal_tasks", JSON.stringify(tasks));
}

// Load from localStorage
function loadFromLocal() {
  const stored = localStorage.getItem("terminal_tasks");
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (e) {
      console.warn(e);
    }
  }
  if (!tasks.length) {
    tasks = [
      { id: Date.now() + 1, text: "Learn terminal commands", completed: false },
      { id: Date.now() + 2, text: "Build a CLI todo app", completed: false },
    ];
  }
}

// Process user command
function processCommand(cmdLine) {
  const trimmed = cmdLine.trim();
  if (trimmed === "") {
    addLine("");
    return;
  }

  const parts = trimmed.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g);
  if (!parts) return;

  const command = parts[0].toLowerCase();

  switch (command) {
    case "help":
      showHelp();
      break;
    case "list":
      renderList();
      break;
    case "clear":
      clearScreen();
      break;
    case "add":
      if (parts.length < 2) {
        addLine('❌ Usage: add "task description"', true);
        return;
      }
      let taskText = parts[1];
      if (taskText.startsWith('"') && taskText.endsWith('"')) {
        taskText = taskText.slice(1, -1);
      } else if (taskText.startsWith("'") && taskText.endsWith("'")) {
        taskText = taskText.slice(1, -1);
      }
      addTask(taskText);
      break;
    case "done":
      if (parts.length < 2) {
        addLine("❌ Usage: done <number>   Example: done 2", true);
        return;
      }
      const doneNum = parseInt(parts[1]);
      if (isNaN(doneNum))
        addLine("❌ Invalid number. Use a number like 'done 3'", true);
      else markDone(doneNum);
      break;
    case "undone":
      if (parts.length < 2) {
        addLine("❌ Usage: undone <number>   Example: undone 1", true);
        return;
      }
      const undoneNum = parseInt(parts[1]);
      if (isNaN(undoneNum))
        addLine("❌ Invalid number. Use a number like 'undone 5'", true);
      else markUndone(undoneNum);
      break;
    case "del":
      if (parts.length < 2) {
        addLine("❌ Usage: del <number>   Example: del 4", true);
        return;
      }
      const delNum = parseInt(parts[1]);
      if (isNaN(delNum))
        addLine("❌ Invalid number. Use a number like 'del 2'", true);
      else deleteTask(delNum);
      break;
    default:
      addLine(
        `bash: command not found: ${command}. Type 'help' for available commands.`,
        true,
      );
  }
}

// Handle input (Enter key)
function setupInput() {
  cmdInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const rawCmd = cmdInput.value;
      addLine(`$ ${rawCmd}`, false, true);
      processCommand(rawCmd);
      cmdInput.value = "";
      terminalContent.scrollTop = terminalContent.scrollHeight;
    }
  });
}

// Initialization
function init() {
  loadFromLocal();
  addLine("💻 Task Terminal ready.", false, true);
  addLine(
    `📊 ${tasks.length} task(s) in storage (${tasks.filter((t) => t.completed).length} completed).`,
  );
  addLine("Type 'help' to get started.");
  setupInput();
}

init();
