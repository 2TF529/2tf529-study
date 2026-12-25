(() => {
  const menu = document.getElementById("study-tools");
  const version = new URL(document.currentScript.src).search;
  const scripts = new Map();
  const tools = {
    calculator: ["#calc-toggle-btn", "c"],
    whiteboard: ["#wb-toggle-btn", "b"],
    "periodic-table": [".pt-floating-btn", "p"]
  };

  function load(name) {
    if (!scripts.has(name)) {
      const script = document.createElement("script");
      script.src = `/js/${name}.js${version}`;
      scripts.set(name, new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => {
          scripts.delete(name);
          script.remove();
          reject(new Error("Không tải được công cụ."));
        };
        document.head.append(script);
      }));
    }
    return scripts.get(name);
  }

  function open(name) {
    return load(name).then(() => {
      menu.open = false;
      document.querySelector(tools[name][0])?.click();
    }).catch(error => { document.getElementById("study-tools-status").textContent = error.message; });
  }

  menu.addEventListener("click", event => {
    const name = event.target.closest("button")?.dataset.tool;
    if (Object.hasOwn(tools, name)) open(name);
  });
  window.addEventListener("keydown", event => {
    if (!event.altKey || event.repeat) return;
    const name = Object.keys(tools).find(key => tools[key][1] === event.key.toLowerCase());
    if (!name || document.querySelector(tools[name][0])) return;
    event.preventDefault();
    open(name);
  });
  function loadTranslation() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim() || scripts.has("translate")) return;
    load("translate").then(() => document.dispatchEvent(new MouseEvent("mouseup"))).catch(() => {});
  }
  document.addEventListener("mouseup", loadTranslation);
  document.addEventListener("touchend", loadTranslation);
})();
