const STOP_BUTTON_SELECTOR = 'button[data-testid="stop-button"]';

let wasGenerating = false;
let scheduledCheck = null;

function isGenerating() {
  return Boolean(document.querySelector(STOP_BUTTON_SELECTOR));
}

function safeSendMessage(payload) {
  // If the extension was reloaded/unloaded, runtime.id is missing and sendMessage will throw.
  if (!chrome?.runtime?.id) return;

  try {
    chrome.runtime.sendMessage(payload).catch(() => {});
  } catch (error) {
    // Happens if the extension was reloaded/unloaded while this content script is still running.
    console.warn("Brainrot: unable to message background", error);
  }
}

function notifyState() {
  const generating = isGenerating();

  if (generating && !wasGenerating) {
    safeSendMessage({ type: "generation-start" });
  } else if (!generating && wasGenerating) {
    safeSendMessage({ type: "generation-complete" });
  }

  wasGenerating = generating;
}

function scheduleCheck() {
  if (scheduledCheck) return;
  scheduledCheck = setTimeout(() => {
    scheduledCheck = null;
    notifyState();
  }, 100);
}

function initObserver() {
  const target = document.body;
  if (!target) return;

  notifyState();

  const observer = new MutationObserver(scheduleCheck);
  observer.observe(target, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initObserver);
} else {
  initObserver();
}
