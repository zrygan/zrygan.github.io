// Shows the highlighter cursor while text is being selected with the mouse.
(function () {
  const root = document.documentElement;
  let pressed = false;

  function stop() {
    pressed = false;
    root.classList.remove("highlighting");
  }

  document.addEventListener("pointerdown", (event) => {
    pressed = event.button === 0;
  });
  document.addEventListener("selectionchange", () => {
    if (pressed && !window.getSelection().isCollapsed) {
      root.classList.add("highlighting");
    }
  });
  document.addEventListener("pointerup", stop);
  document.addEventListener("pointercancel", stop);
  document.addEventListener("dragend", stop);
  window.addEventListener("blur", stop);
})();
