# ChatGPT Brainrot Redirect

Chrome/Chromium extension that sends you to YouTube Shorts while ChatGPT generates a reply, then snaps you back once the answer is ready.

## Install
1) Clone/download this folder.  
2) Open `chrome://extensions` (or the equivalent in your Chromium-based browser).  
3) Toggle **Developer mode** on.  
4) Click **Load unpacked** and choose this directory.

## How it works
- A content script on ChatGPT watches for the `Stop generating` button (`data-testid="stop-button"`).  
- When it appears, the background service worker opens a YouTube Shorts tab and focuses it.  
- When generation finishes (button disappears), the background returns focus to the ChatGPT tab and closes the Shorts tab.

## Notes
- Matches both `https://chatgpt.com/*` and `https://chat.openai.com/*`.  
- If the Shorts tab was closed manually, the next generation recreates it.  
- You can adjust the target URL by editing `REELS_URL` in `background.js`.

## Detailed behavior
- **Detection (contentScript.js)**: Runs on ChatGPT pages and looks for the `Stop generating` button (`data-testid="stop-button"`). If it appears, we consider ChatGPT “generating”; when it disappears, generation is “complete.” A MutationObserver keeps the detection lightweight by reacting to DOM changes.
- **Messaging**: On state changes, the content script sends `generation-start` or `generation-complete` to the background. Messages are guarded with a `chrome.runtime.id` check to avoid errors if the extension reloads.
- **Background coordination (background.js)**:
  - Remembers the ChatGPT tab and window IDs when generation starts.
  - Opens or focuses a Shorts tab at `https://www.youtube.com/shorts`. If the tab already exists but was closed, it creates a new one.
  - On completion, focuses the ChatGPT window and tab, then closes the Shorts tab. If the stored tab was lost (e.g., user closed it), it searches for any ChatGPT tab and focuses that as a fallback.
- **Manifest (manifest.json)**: MV3 extension with a background service worker, content script on ChatGPT domains, and `tabs` permission to manage focus and open/close tabs.
- **Limitations**: Detection is tied to the `Stop generating` button. If ChatGPT changes its UI, update the selector in `contentScript.js`. Opening and closing tabs may be blocked by aggressive tab-management extensions or browser policies.
