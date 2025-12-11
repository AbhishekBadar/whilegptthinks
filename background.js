const REELS_URL = "https://www.youtube.com/shorts";

let chatgptTabId = null;
let chatgptWindowId = null;
let reelsTabId = null;

chrome.runtime.onMessage.addListener((message, sender) => {
  if (!message?.type) return;

  if (message.type === "generation-start" && sender?.tab?.id) {
    chatgptTabId = sender.tab.id;
    chatgptWindowId = sender.tab.windowId;
    openOrFocusReels();
  }

  if (message.type === "generation-complete") {
    returnToChatGPT();
  }
});

async function openOrFocusReels() {
  try {
    if (reelsTabId) {
      const existing = await chrome.tabs.get(reelsTabId);
      if (existing) {
        await chrome.tabs.update(reelsTabId, { url: REELS_URL, active: true });
        return;
      }
    }
  } catch (error) {
    reelsTabId = null;
  }

  try {
    const tab = await chrome.tabs.create({ url: REELS_URL, active: true });
    reelsTabId = tab.id;
  } catch (error) {
    console.error("Failed to open reels tab", error);
  }
}

async function returnToChatGPT() {
  if (chatgptWindowId !== null) {
    try {
      await chrome.windows.update(chatgptWindowId, { focused: true });
    } catch (error) {
      console.warn("Failed to focus ChatGPT window", error);
    }
  }

  if (chatgptTabId !== null) {
    try {
      await chrome.tabs.update(chatgptTabId, { active: true, highlighted: true });
    } catch (error) {
      console.warn("Stored ChatGPT tab missing; searching for another ChatGPT tab", error);
      try {
        const [candidate] = await chrome.tabs.query({
          url: ["https://chatgpt.com/*", "https://chat.openai.com/*"],
        });
        if (candidate) {
          chatgptTabId = candidate.id;
          chatgptWindowId = candidate.windowId;
          await chrome.windows.update(candidate.windowId, { focused: true });
          await chrome.tabs.update(candidate.id, { active: true, highlighted: true });
        }
      } catch (innerError) {
        console.error("Failed to recover ChatGPT tab", innerError);
      }
    }
  }

  if (reelsTabId !== null) {
    try {
      await chrome.tabs.remove(reelsTabId);
    } catch (error) {
      console.warn("Unable to close reels tab", error);
    }
    reelsTabId = null;
  }
}
