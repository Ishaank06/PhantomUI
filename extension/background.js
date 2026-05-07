chrome.runtime.onInstalled.addListener(() => {
  console.log("Phantom UI installed. Ready for gesture navigation.");
});

// For debugger API to simulate clicks later (if needed beyond normal DOM events)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "simulateClick") {
    // Handling system level clicks through chrome.debugger or similar
  }
});
