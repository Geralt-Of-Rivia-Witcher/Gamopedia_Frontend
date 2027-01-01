(() => {
  try {
    const saved = localStorage.getItem("gamopedia-theme");
    const theme =
      saved === "light" || saved === "dark"
        ? saved
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#18201b" : "#f1eee5");
  } catch {
    document.documentElement.dataset.theme = "light";
  }
})();
