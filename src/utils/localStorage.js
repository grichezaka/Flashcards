export function loadStats() {
    const raw = localStorage.getItem("flashcardStats");
    return raw ? JSON.parse(raw) : {};
}

export function saveStats(stats) {
    localStorage.setItem("flashcardStats", JSON.stringify(stats));
}
