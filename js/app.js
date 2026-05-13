import { TaskStore } from "./taskStore.js";
import { TerminalUI } from "./terminalUI.js";

export class App {
  constructor() {
    this.store = new TaskStore();
    this.ui = new TerminalUI(
      document.getElementById("terminalContent"),
      document.getElementById("cmdInput"),
    );
    this._init();
  }

  _init() {
    const counts = this.store.getCounts();
    this.ui.addLine("💻 Task Terminal ready.", false, true);
    this.ui.addLine(
      `📊 ${counts.total} task(s) in storage (${counts.completed} completed).`,
    );
    this.ui.addLine("Type 'help' to get started.");
    this.ui.setupInput((cmd) => this.processCommand(cmd));
  }

  processCommand(raw) {
    const trimmed = raw.trim();
    if (trimmed === "") {
      this.ui.addLine("");
      return;
    }

    const parts = trimmed.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g);
    if (!parts) return;

    const command = parts[0].toLowerCase();

    switch (command) {
      case "help":
        this.ui.showHelp();
        break;
      case "list":
        this.ui.renderList(this.store.getAll());
        break;
      case "clear":
        this.ui.clearScreen();
        break;
      case "add":
        if (parts.length < 2) {
          this.ui.addLine('❌ Usage: add "task description"', true);
          return;
        }
        let text = parts[1];
        if (
          (text.startsWith('"') && text.endsWith('"')) ||
          (text.startsWith("'") && text.endsWith("'"))
        ) {
          text = text.slice(1, -1);
        }
        const newTask = this.store.add(text);
        this.ui.addLine(
          `✅ Task "${newTask.text}" added (now ${this.store.getCounts().total} total)`,
        );
        break;
      case "done":
      case "undone":
      case "del": {
        if (parts.length < 2) {
          this.ui.addLine(`❌ Usage: ${command} <number>`, true);
          return;
        }
        const num = parseInt(parts[1]);
        if (isNaN(num)) {
          this.ui.addLine(
            '❌ Invalid number. Use a number like "done 3"',
            true,
          );
          return;
        }
        this._executeAction(command, num);
        break;
      }
      default:
        this.ui.addLine(
          `bash: command not found: ${command}. Type 'help' for available commands.`,
          true,
        );
    }
  }

  _executeAction(action, index) {
    let result, message;
    switch (action) {
      case "done": {
        result = this.store.markDone(index);
        if (!result)
          message = `❌ Invalid task number ${index}. Use 'list' to see valid numbers.`;
        else if (result === "already_done")
          message = `⚠️ Task "${result.text}" is already completed.`;
        else message = `✅ Task "${result.text}" marked as done.`;
        break;
      }
      case "undone": {
        result = this.store.markUndone(index);
        if (!result)
          message = `❌ Invalid task number ${index}. Use 'list' to see valid numbers.`;
        else if (result === "already_undone")
          message = `⚠️ Task "${result.text}" is not completed yet.`;
        else message = `🔄 Task "${result.text}" marked as not done.`;
        break;
      }
      case "del": {
        result = this.store.delete(index);
        if (!result)
          message = `❌ Invalid task number ${index}. Use 'list' to see valid numbers.`;
        else message = `🗑️ Task "${result.text}" deleted.`;
        break;
      }
    }
    this.ui.addLine(
      message,
      !result || result === "already_done" || result === "already_undone"
        ? true
        : false,
    );
  }
}
