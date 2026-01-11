const TIMER_DURATION_MS = 25 * 60 * 1000; // 25 minutes
// const TIMER_DURATION_MS = 6000; // 6 seconds for testing

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.type === "START_TIMER") {
        const endTime = Date.now() + TIMER_DURATION_MS;

        // Save to storage
        chrome.storage.local.set({ devboost_timer_endTime: endTime });

        // Create notification alarm
        chrome.alarms.create("devboost_focus_timer", { when: endTime });

        sendResponse({ status: "started", endTime });
    }

    else if (message.type === "STOP_TIMER" || message.type === "RESET_TIMER") {
        chrome.storage.local.remove("devboost_timer_endTime");
        chrome.alarms.clear("devboost_focus_timer");
        sendResponse({ status: "reset" });
    }

    else if (message.type === "GET_TIMER_STATE") {
        chrome.storage.local.get("devboost_timer_endTime", (result) => {
            const endTime = result.devboost_timer_endTime;
            if (endTime && endTime > Date.now()) {
                sendResponse({ running: true, endTime });
            } else {
                sendResponse({ running: false });
            }
        });
        return true; // Keep channel open for async response
    }

    // Always return true to avoid "message channel closed before a response was received"
    return true;
});

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "devboost_focus_timer") {
        chrome.storage.local.remove("devboost_timer_endTime");

        chrome.notifications.create({
            type: "basic",
            iconUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKwAEQAAAABJRU5ErkJggg==",
            title: "DevBoost – Focus Complete",
            message: "Great job! Time to take a break 🚀"
        });
    }
});
