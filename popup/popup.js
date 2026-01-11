document.addEventListener("DOMContentLoaded", () => {

    /* ===============================
       TAB SWITCHING
    =============================== */

    const tabs = document.querySelectorAll(".nav-item");
    const panes = document.querySelectorAll(".tab-pane");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            panes.forEach(p => p.classList.remove("active"));

            tab.classList.add("active");
            const targetId = tab.getAttribute("data-tab");
            const targetPane = document.getElementById(targetId);
            if (targetPane) targetPane.classList.add("active");
        });
    });

    /* ===============================
       QUICK SEARCH (GitHub / StackOverflow)
    =============================== */

    const searchInput = document.getElementById("searchInput");
    const githubBtn = document.getElementById("githubSearch");
    const stackBtn = document.getElementById("stackSearch");

    if (searchInput && githubBtn) {
        githubBtn.addEventListener("click", () => {
            const query = searchInput.value.trim();
            if (!query) {
                alert("Please enter a search query");
                return;
            }

            const url = `https://github.com/search?q=${encodeURIComponent(query)}`;
            chrome.tabs.create({ url });
        });
    }

    if (searchInput && stackBtn) {
        stackBtn.addEventListener("click", () => {
            const query = searchInput.value.trim();
            if (!query) {
                alert("Please enter a search query");
                return;
            }

            const url = `https://stackoverflow.com/search?q=${encodeURIComponent(query)}`;
            chrome.tabs.create({ url });
        });
    }

    /* ===============================
       SNIPPETS FEATURE
    =============================== */

    const snippetSection = document.getElementById("snippets");
    const emptyState = snippetSection ? snippetSection.querySelector(".empty-state") : null;
    const addBtn = snippetSection ? snippetSection.querySelector('.icon-btn[aria-label="Add Snippet"]') : null;

    if (snippetSection && emptyState && addBtn) {
        let snippetList = document.createElement("div");
        snippetList.className = "snippet-list";
        snippetList.style.marginTop = "10px";
        snippetSection.insertBefore(snippetList, emptyState.nextSibling);

        let snippets = [];

        chrome.storage.local.get(["devboost_snippets"], (result) => {
            if (result.devboost_snippets) {
                snippets = result.devboost_snippets;
            }
            renderSnippets();
        });

        function renderSnippets() {
            snippetList.innerHTML = "";

            if (snippets.length === 0) {
                emptyState.style.display = "block";
                snippetList.style.display = "none";
            } else {
                emptyState.style.display = "none";
                snippetList.style.display = "block";

                snippets.forEach((snippet, index) => {
                    const item = document.createElement("div");
                    item.className = "snippet-item";
                    item.style.cssText = `
                        background-color: var(--bg-secondary);
                        border: 1px solid var(--border-color);
                        border-radius: var(--radius-md);
                        padding: 12px;
                        margin-bottom: 8px;
                    `;

                    const header = document.createElement("div");
                    header.style.cssText = "display:flex; justify-content:space-between; margin-bottom:8px;";

                    const title = document.createElement("div");
                    title.textContent = snippet.title;
                    title.style.cssText = "font-weight:600; color:var(--accent-color);";

                    const actions = document.createElement("div");

                    const copyBtn = document.createElement("button");
                    copyBtn.className = "btn-outline";
                    copyBtn.textContent = "Copy";
                    copyBtn.onclick = () => copyText(snippet.code, copyBtn);

                    const delBtn = document.createElement("button");
                    delBtn.innerHTML = "&times;";
                    delBtn.className = "icon-btn";
                    delBtn.onclick = () => deleteSnippet(index);

                    actions.appendChild(copyBtn);
                    actions.appendChild(delBtn);

                    header.appendChild(title);
                    header.appendChild(actions);

                    const code = document.createElement("pre");
                    code.textContent = snippet.code;
                    code.style.cssText = `
                        background: var(--bg-primary);
                        padding: 8px;
                        font-size: 11px;
                        border-radius: 4px;
                        overflow-x: auto;
                    `;

                    item.appendChild(header);
                    item.appendChild(code);
                    snippetList.appendChild(item);
                });
            }
        }

        addBtn.addEventListener("click", () => {
            if (document.querySelector(".add-snippet-container")) return;

            const form = document.createElement("div");
            form.className = "add-snippet-container";
            form.innerHTML = `
                <input id="new-snippet-title" placeholder="Snippet title" />
                <textarea id="new-snippet-code" placeholder="Code"></textarea>
                <button id="save-snippet">Save</button>
                <button id="cancel-snippet">Cancel</button>
            `;

            snippetSection.insertBefore(form, snippetList);
            snippetList.style.display = "none";
            emptyState.style.display = "none";
            addBtn.style.display = "none";

            document.getElementById("save-snippet").onclick = () => {
                const title = document.getElementById("new-snippet-title").value.trim();
                const code = document.getElementById("new-snippet-code").value.trim();

                if (!title || !code) return;

                snippets.unshift({ title, code });
                saveSnippets();
                form.remove();
                addBtn.style.display = "flex";
                renderSnippets();
            };

            document.getElementById("cancel-snippet").onclick = () => {
                form.remove();
                addBtn.style.display = "flex";
                renderSnippets();
            };
        });

        function saveSnippets() {
            chrome.storage.local.set({ devboost_snippets: snippets });
        }

        function deleteSnippet(index) {
            if (confirm("Delete this snippet?")) {
                snippets.splice(index, 1);
                saveSnippets();
                renderSnippets();
            }
        }

        function copyText(text, btn) {
            navigator.clipboard.writeText(text).then(() => {
                btn.textContent = "Copied!";
                setTimeout(() => (btn.textContent = "Copy"), 1000);
            });
        }
    }


    /* ===============================
       NOTES & TODOS FEATURE
    =============================== */

    const notesSection = document.getElementById("notes");
    const notesEmptyState = notesSection ? notesSection.querySelector(".empty-state") : null;
    const addNoteBtn = notesSection ? notesSection.querySelector('.icon-btn[aria-label="Add Note"]') : null;

    if (notesSection && notesEmptyState && addNoteBtn) {

        let todoList = document.createElement("div");
        todoList.className = "todo-list";
        todoList.style.marginTop = "10px";
        notesSection.insertBefore(todoList, notesEmptyState.nextSibling);

        let todos = [];

        chrome.storage.local.get(["devboost_todos"], (result) => {
            if (result.devboost_todos) {
                todos = result.devboost_todos;
            }
            renderTodos();
        });

        function renderTodos() {
            todoList.innerHTML = "";

            if (todos.length === 0) {
                notesEmptyState.style.display = "block";
                todoList.style.display = "none";
            } else {
                notesEmptyState.style.display = "none";
                todoList.style.display = "block";

                todos.forEach((todo, index) => {
                    const item = document.createElement("div");
                    item.className = "todo-item";
                    item.style.cssText = `
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 10px;
                        background-color: var(--bg-secondary);
                        border: 1px solid var(--border-color);
                        border-radius: var(--radius-md);
                        margin-bottom: 8px;
                    `;

                    const checkbox = document.createElement("input");
                    checkbox.type = "checkbox";
                    checkbox.checked = todo.completed;
                    checkbox.style.cssText = `
                        accent-color: var(--accent-color);
                        width: 16px;
                        height: 16px;
                        cursor: pointer;
                    `;
                    checkbox.onchange = () => toggleTodo(index);

                    const label = document.createElement("label");
                    label.textContent = todo.text;
                    label.style.cssText = `
                        font-size: 13px;
                        cursor: pointer;
                        flex: 1;
                        ${todo.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}
                    `;
                    label.onclick = () => {
                        checkbox.checked = !checkbox.checked;
                        toggleTodo(index);
                    };

                    const delBtn = document.createElement("button");
                    delBtn.innerHTML = "&times;";
                    delBtn.className = "icon-btn";
                    delBtn.onclick = () => deleteTodo(index);

                    item.appendChild(checkbox);
                    item.appendChild(label);
                    item.appendChild(delBtn);
                    todoList.appendChild(item);
                });
            }
        }

        addNoteBtn.addEventListener("click", () => {
            if (document.querySelector(".add-todo-container")) return;

            const form = document.createElement("div");
            form.className = "add-todo-container";
            form.style.cssText = `
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-md);
                padding: 12px;
                margin-bottom: 12px;
            `;
            form.innerHTML = `
                <input id="new-todo-text" placeholder="What needs to be done?" style="
                    width: 100%;
                    padding: 8px 12px;
                    border-radius: var(--radius-md);
                    border: 1px solid var(--border-color);
                    background-color: var(--bg-primary);
                    color: var(--text-primary);
                    font-family: inherit;
                    font-size: 13px;
                    margin-bottom: 8px;
                "/>
                <div style="display: flex; gap: 8px;">
                    <button id="save-todo" class="btn btn-primary" style="flex: 1;">Save</button>
                    <button id="cancel-todo" class="btn btn-outline" style="flex: 1;">Cancel</button>
                </div>
            `;

            notesSection.insertBefore(form, todoList);
            todoList.style.display = "none";
            notesEmptyState.style.display = "none";
            addNoteBtn.style.display = "none";

            const input = document.getElementById("new-todo-text");
            input.focus();

            document.getElementById("save-todo").onclick = () => {
                const text = input.value.trim();

                if (!text) return;

                todos.unshift({ text, completed: false });
                saveTodos();
                form.remove();
                addNoteBtn.style.display = "flex";
                renderTodos();
            };

            document.getElementById("cancel-todo").onclick = () => {
                form.remove();
                addNoteBtn.style.display = "flex";
                renderTodos();
            };

            // Allow Enter key to save
            input.addEventListener("keypress", (e) => {
                if (e.key === "Enter") {
                    document.getElementById("save-todo").click();
                }
            });
        });

        function saveTodos() {
            chrome.storage.local.set({ devboost_todos: todos });
        }

        function deleteTodo(index) {
            if (confirm("Delete this todo?")) {
                todos.splice(index, 1);
                saveTodos();
                renderTodos();
            }
        }

        function toggleTodo(index) {
            todos[index].completed = !todos[index].completed;
            saveTodos();
            renderTodos();
        }

    }


    /* ===============================
       FOCUS TIMER (Popup → Background)
    =============================== */

    const startTimerBtn = document.getElementById("startTimerBtn");
    const resetTimerBtn = document.getElementById("resetTimerBtn");
    const timerDisplay = document.getElementById("timerTime");

    let timerInterval = null;

    function formatTime(ms) {
        const totalSeconds = Math.ceil(ms / 1000); // Changed to ceil for better countdown feel
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function clearLocalInterval() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function resetUI() {
        clearLocalInterval();
        if (timerDisplay) timerDisplay.textContent = "25:00";
        if (startTimerBtn) {
            startTimerBtn.textContent = "Start";
            startTimerBtn.disabled = false;
        }
    }

    function checkTime(endTime) {
        const now = Date.now();
        const remaining = endTime - now;

        if (remaining <= 0) {
            resetUI();
            return;
        }

        if (timerDisplay) timerDisplay.textContent = formatTime(remaining);
    }

    function startTimerUI(endTime) {
        clearLocalInterval();
        checkTime(endTime);

        timerInterval = setInterval(() => checkTime(endTime), 1000);

        if (startTimerBtn) {
            startTimerBtn.textContent = "Running...";
            startTimerBtn.disabled = true;
        }
    }

    // 1. Initial State Check
    if (chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: "GET_TIMER_STATE" }, (response) => {
            if (chrome.runtime.lastError) {
                console.log("DevBoost: Background not ready or error:", chrome.runtime.lastError.message);
                return;
            }
            if (response && response.running && response.endTime) {
                startTimerUI(response.endTime);
            }
        });
    }

    // 2. Start Handler
    if (startTimerBtn) {
        startTimerBtn.addEventListener("click", () => {
            console.log("DevBoost: Start clicked");

            // Optimistic UI update
            startTimerBtn.textContent = "Starting...";
            startTimerBtn.disabled = true;

            chrome.runtime.sendMessage({ type: "START_TIMER" }, (res) => {
                const err = chrome.runtime.lastError;
                if (err) {
                    console.error("DevBoost Warning:", err.message);
                    alert("Error starting timer. Please reload the extension.");
                    resetUI();
                    return;
                }

                if (res && res.endTime) {
                    startTimerUI(res.endTime);
                } else {
                    resetUI();
                }
            });
        });
    }

    // 3. Reset Handler
    if (resetTimerBtn) {
        resetTimerBtn.addEventListener("click", () => {
            console.log("DevBoost: Reset clicked");
            resetUI(); // Immediate UI feedback

            chrome.runtime.sendMessage({ type: "RESET_TIMER" }, (res) => {
                if (chrome.runtime.lastError) {
                    console.log("DevBoost Warning:", chrome.runtime.lastError.message);
                }
            });
        });
    }


    /* ===============================
       DARK MODE TOGGLE (Popup → Content Script)
    =============================== */

    const darkToggle = document.getElementById("darkModeToggle");

    if (darkToggle) {
        darkToggle.addEventListener("change", () => {
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (!tabs[0]) return;

                chrome.tabs.sendMessage(tabs[0].id, {
                    type: "TOGGLE_DARK_MODE"
                }).catch(err => {
                    console.warn("Could not send message to content script.", err);
                });
            });
        });
    }


    /* ===============================
       SYNC DARK MODE TOGGLE STATE
    =============================== */

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]) return;

        const url = new URL(tabs[0].url);
        const domain = url.hostname;

        if (url.protocol.startsWith('chrome')) {
            if (darkToggle) darkToggle.disabled = true;
            return;
        }

        chrome.storage.local.get("devboost_dark_sites", (res) => {
            const sites = res.devboost_dark_sites || {};
            if (darkToggle) darkToggle.checked = !!sites[domain];
        });
    });

});
