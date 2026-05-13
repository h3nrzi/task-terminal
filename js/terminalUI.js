export class TerminalUI {
  constructor(terminalEl, inputEl) {
    this.terminal = terminalEl;
    this.input = inputEl;
  }

  addLine(text, isError = false, isSpecial = false) {
    const div = document.createElement("div");
    div.className = "line";
    if (isError) div.classList.add("error");
    else if (isSpecial) div.classList.add("special");
    div.innerHTML = text;
    this.terminal.appendChild(div);
    this._scrollDown();
  }

  clearScreen() {
    this.terminal.innerHTML = "";
    this.addLine("Terminal cleared.", false, true);
    this.addLine("Type 'help' for commands.");
  }

  showHelp() {
    const pad = (str, width) =>
      str + " ".repeat(Math.max(1, width - str.length));
    this.addLine("📖 Available commands:", false, true);
    this.addLine(pad("  help", 50) + "Show this help");
    this.addLine(
      pad('  add "task description"', 50) +
        "Add a new task (use double quotes)",
    );
    this.addLine("  " + " ".repeat(55) + 'Example: add "Write documentation"');
    this.addLine(pad("  list", 50) + "List all tasks with IDs");
    this.addLine(pad("  done <task-id>", 59) + "Mark a task as completed");
    this.addLine("  " + " ".repeat(55) + "Example: done 2");
    this.addLine(
      pad("  undone <task-id>", 59) + "Mark a task as not completed",
    );
    this.addLine("  " + " ".repeat(55) + "Example: undone 3");
    this.addLine(pad("  del <task-id>", 59) + "Delete a task permanently");
    this.addLine("  " + " ".repeat(55) + "Example: del 1");
    this.addLine(pad("  clear", 50) + "Clear terminal screen");
    this.addLine("—————————————————————————");
  }

  renderList(tasks) {
    if (tasks.length === 0) {
      this.addLine('📭 No tasks. Add one with add "your task"');
      return;
    }
    this.addLine("📋 Task list:", false, true);
    tasks.forEach((task, idx) => {
      const status = task.completed ? "✅" : "⭕";
      this.addLine(
        `  ${idx + 1}. [${status}] <span class="persian-text">${this._escapeHtml(task.text)}</span>`,
      );
    });
  }

  setupInput(onCommand) {
    this.input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const raw = this.input.value;
        this.addLine(`$ ${raw}`, false, true);
        onCommand(raw);
        this.input.value = "";
        this._scrollDown();
      }
    });
  }

  _escapeHtml(str) {
    return str.replace(
      /[&<>]/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
        })[m],
    );
  }

  _scrollDown() {
    this.terminal.scrollTop = this.terminal.scrollHeight;
  }
}
