// Content script injected into every page
// In a real extension, this would either contain the bundled MediaPipe logic 
// or communicate with an offscreen document or iframe running the vision model.

let phantomHUD = null;
let phantomCursor = null;

function injectHUD() {
  if (phantomHUD) return;
  
  phantomHUD = document.createElement("div");
  phantomHUD.id = "phantom-ui-hud";
  phantomHUD.innerHTML = `
    <div class="phantom-status">
      <span class="phantom-icon">👀</span>
      <span class="phantom-text">Phantom Active</span>
    </div>
  `;
  document.body.appendChild(phantomHUD);

  phantomCursor = document.createElement("div");
  phantomCursor.id = "phantom-ui-cursor";
  document.body.appendChild(phantomCursor);
}

function removeHUD() {
  if (phantomHUD) {
    phantomHUD.remove();
    phantomHUD = null;
  }
  if (phantomCursor) {
    phantomCursor.remove();
    phantomCursor = null;
  }
}

// Listen for messages from background (or mock logic)
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggle") {
    if (msg.state === "active") injectHUD();
    else removeHUD();
  }
});

// Example mock for scrolling and clicking based on simulated events
window.addEventListener("phantom-gesture", (e) => {
  const { gesture, x, y } = e.detail;
  
  if (phantomCursor) {
    phantomCursor.style.left = x + "px";
    phantomCursor.style.top = y + "px";
  }

  if (gesture === "Pinch") {
    // Simulate click
    const element = document.elementFromPoint(x, y);
    if (element) {
      element.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y }));
    }
  } else if (gesture === "L-Shape") {
    // Scroll
    if (y < window.innerHeight * 0.3) {
      window.scrollBy({ top: -50, behavior: "smooth" });
    } else if (y > window.innerHeight * 0.7) {
      window.scrollBy({ top: 50, behavior: "smooth" });
    }
  }
});
