(function () {
  const storageKey = "apple-todo.tasks.v1";
  const themeKey = "apple-todo.theme.v1";
  const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "short"
  });

  const taskForm = document.querySelector("#taskForm");
  const taskInput = document.querySelector("#taskInput");
  const taskList = document.querySelector("#taskList");
  const emptyState = document.querySelector("#emptyState");
  const remainingCount = document.querySelector("#remainingCount");
  const doneCount = document.querySelector("#doneCount");
  const streakLabel = document.querySelector("#streakLabel");
  const todayLabel = document.querySelector("#todayLabel");
  const clearDone = document.querySelector("#clearDone");
  const exportTasks = document.querySelector("#exportTasks");
  const themeToggle = document.querySelector("#themeToggle");

  let selectedDue = "today";
  let currentFilter = "all";
  let tasks = loadTasks();

  todayLabel.textContent = dateFormatter.format(new Date());
  applyTheme(localStorage.getItem(themeKey) || "light");
  render();

  taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const title = taskInput.value.trim();

    if (!title) {
      taskInput.focus();
      return;
    }

    tasks.unshift({
      id: window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : String(Date.now()),
      title,
      due: selectedDue,
      done: false,
      createdAt: new Date().toISOString()
    });

    taskInput.value = "";
    persist();
    render();
  });

  document.querySelectorAll("[data-due]").forEach(function (button) {
    button.addEventListener("click", function () {
      selectedDue = button.dataset.due;
      document.querySelectorAll("[data-due]").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });
      taskInput.focus();
    });
  });

  document.querySelectorAll("[data-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      currentFilter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });
      render();
    });
  });

  taskList.addEventListener("click", function (event) {
    const action = event.target.closest("[data-action]");
    if (!action) {
      return;
    }

    const item = action.closest("[data-id]");
    const id = item.dataset.id;

    if (action.dataset.action === "toggle") {
      tasks = tasks.map(function (task) {
        return task.id === id ? Object.assign({}, task, { done: !task.done }) : task;
      });
    }

    if (action.dataset.action === "delete") {
      tasks = tasks.filter(function (task) {
        return task.id !== id;
      });
    }

    persist();
    render();
  });

  clearDone.addEventListener("click", function () {
    tasks = tasks.filter(function (task) {
      return !task.done;
    });
    persist();
    render();
  });

  exportTasks.addEventListener("click", async function () {
    const text = tasks
      .map(function (task) {
        const mark = task.done ? "[x]" : "[ ]";
        return `${mark} ${task.title} - ${formatDue(task.due)}`;
      })
      .join("\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: "今日待办", text: text || "暂无待办" });
        return;
      }

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text || "暂无待办");
      } else {
        copyWithFallback(text || "暂无待办");
      }

      flashExportLabel("已复制");
    } catch (error) {
      copyWithFallback(text || "暂无待办");
      flashExportLabel("已复制");
    }
  });

  themeToggle.addEventListener("click", function () {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem(themeKey, nextTheme);
  });

  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  function render() {
    const visibleTasks = tasks.filter(function (task) {
      if (currentFilter === "active") {
        return !task.done;
      }
      if (currentFilter === "done") {
        return task.done;
      }
      return true;
    });

    taskList.innerHTML = visibleTasks.map(renderTask).join("");
    emptyState.classList.toggle("is-visible", visibleTasks.length === 0);

    const done = tasks.filter(function (task) {
      return task.done;
    }).length;
    const active = tasks.length - done;
    const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

    remainingCount.textContent = active;
    doneCount.textContent = done;
    streakLabel.textContent = `${percent}%`;
    clearDone.disabled = done === 0;
  }

  function renderTask(task) {
    const checked = task.done ? "true" : "false";
    const doneClass = task.done ? " is-done" : "";
    return `
      <li class="task-item${doneClass}" data-id="${escapeHtml(task.id)}">
        <button class="task-check" type="button" data-action="toggle" aria-label="切换完成状态" aria-pressed="${checked}">
          ${task.done ? "✓" : ""}
        </button>
        <span class="task-text">
          <span class="task-title">${escapeHtml(task.title)}</span>
          <span class="task-date">${formatDue(task.due)}</span>
        </span>
        <button class="delete-button" type="button" data-action="delete" aria-label="删除待办">×</button>
      </li>
    `;
  }

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }

  function persist() {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
  }

  function formatDue(due) {
    if (due === "today") {
      return "今天";
    }
    if (due === "tomorrow") {
      return "明天";
    }
    return "无日期";
  }

  function flashExportLabel(label) {
    exportTasks.textContent = label;
    window.setTimeout(function () {
      exportTasks.textContent = "导出";
    }, 1200);
  }

  function copyWithFallback(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
})();
