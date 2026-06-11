// Open Side Panel on Icon Click
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error(error));

const RELOAD_CLEANUP_KEYS = [
    'grokLoopScenes',
    'grokLoopInputs',
    'grokLoopState',
    'grokLoopExtractedFrames'
];

function clearDraftStateOnExtensionReload() {
    chrome.storage.local.remove(RELOAD_CLEANUP_KEYS, () => {
        if (chrome.runtime.lastError) {
            console.warn('Reload cleanup failed:', chrome.runtime.lastError.message);
        } else {
            console.log('Cleared draft/runtime state after extension reload.');
        }
    });
}

chrome.runtime.onInstalled.addListener((details) => {
    // Reloading an unpacked extension fires this path; keep saved presets/settings,
    // but clear typed prompt drafts and runtime resume/cache state.
    if (details.reason === 'install' || details.reason === 'update') {
        clearDraftStateOnExtensionReload();
    }
});

chrome.action.onClicked.addListener(() => {
    chrome.runtime.sendMessage({ action: 'SHOW_STARTUP_HELP' }).catch(() => {
        // The panel may still be opening; popup.js also shows this on load.
    });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'SET_TAB_ZOOM') {
        const tabId = sender.tab && sender.tab.id;
        const zoomFactor = Number(message.payload && message.payload.zoomFactor);
        const safeZoom = Number.isFinite(zoomFactor) ? Math.min(Math.max(zoomFactor, 0.25), 5) : 0.5;

        if (!tabId) {
            sendResponse({ success: false, error: 'No sender tab available for zoom change.' });
            return false;
        }

        chrome.tabs.setZoom(tabId, safeZoom, () => {
            if (chrome.runtime.lastError) {
                console.warn('Tab zoom change failed:', chrome.runtime.lastError.message);
                sendResponse({ success: false, error: chrome.runtime.lastError.message });
            } else {
                console.log(`Tab zoom set to ${Math.round(safeZoom * 100)}% for tab ${tabId}.`);
                sendResponse({ success: true, zoomFactor: safeZoom });
            }
        });
        return true;
    }

    if (message.action === 'DOWNLOAD_VIDEO') {
        chrome.downloads.download({
            url: message.payload.url,
            filename: message.payload.filename || 'flow_video.mp4',
            saveAs: false // Auto-save to default folder
        }, (downloadId) => {
            if (chrome.runtime.lastError) {
                console.error('Download failed:', chrome.runtime.lastError);
                sendResponse({ success: false, error: chrome.runtime.lastError.message });
            } else {
                console.log('Download started:', downloadId);
                sendResponse({ success: true, downloadId: downloadId });
            }
        });
        return true; // Keep channel open for async response
    }

    if (message.action === 'FETCH_VIDEO_AS_DATA_URL') {
        console.log('Fetching video blob for CORS bypass:', message.payload.url);
        fetch(message.payload.url)
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                return response.blob();
            })
            .then(blob => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    sendResponse({ success: true, dataUrl: reader.result });
                };
                reader.onerror = () => {
                    sendResponse({ success: false, error: 'Failed to read blob' });
                };
                reader.readAsDataURL(blob);
            })
            .catch(error => {
                console.error('Fetch failed:', error);
                sendResponse({ success: false, error: error.message });
            });
        return true; // Keep channel open for async response
    }
});
