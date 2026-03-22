<script>
    import { decks } from "./data/decks.js";
    import DeckSelector from "./components/DeckSelector.svelte";
    import Card from "./components/Card.svelte";
    import { loadStats, saveStats } from "./utils/localStorage.js";

    let selectedDeck = null;
    let currentCard = null;
    let flipped = false;
    let stats = loadStats();
    let gameOver = false;
    let lang = localStorage.getItem("flashcardLang") || "fr";

    const translations = {
        en: {
            title: "🃏 Flashcards App",
            chooseDeck: "Choose a deck",
            cardsSeen: (seen, total) => `${seen} / ${total} cards seen`,
            back: "← Back",
            backToDecks: "← Back to decks",
            reset: "Reset",
            resetRestart: "🔄 Reset & restart",
            deckCompleted: "🎉 Deck completed!",
            deckCompletedText: (count, name) => `You've seen all ${count} cards in ${name}.`,
            language: "Language",
            loading: "Loading...",
            clickReveal: "Click to reveal definitions",
            instruction: "Check the definitions you found:",
            nextCard: "Next card →",
            prevKnown: "✅ knew it before",
            prevMissed: "❌ missed it before"
        },
        fr: {
            title: "🃏 Appli Flashcards",
            chooseDeck: "Choisis un deck",
            cardsSeen: (seen, total) => `${seen} / ${total} cartes vues`,
            back: "← Retour",
            backToDecks: "← Retour aux decks",
            reset: "Réinitialiser",
            resetRestart: "🔄 Reset & recommencer",
            deckCompleted: "🎉 Deck terminé !",
            deckCompletedText: (count, name) => `Tu as vu les ${count} cartes de ${name}.`,
            language: "Langue",
            loading: "Chargement...",
            clickReveal: "Clique pour révéler les définitions",
            instruction: "Coche les définitions que tu as trouvées :",
            nextCard: "Carte suivante →",
            prevKnown: "✅ déjà connu",
            prevMissed: "❌ raté avant"
        }
    };

    $: labels = translations[lang] || translations.en;

    function isGameOver(deck) {
        if (!stats[deck.name]) return false;
        return deck.cards.every(c =>
            stats[deck.name][c.word]?.lastAnswers?.length > 0
        );
    }

    function selectDeck(deck) {
        selectedDeck = deck;
        if (!stats[deck.name]) stats[deck.name] = {};
        gameOver = isGameOver(deck);
        if (!gameOver) nextCard();
    }

    function nextCard(checkedDefs = []) {
    if (!selectedDeck) return;

    if (currentCard && checkedDefs.length > 0) {
        if (!stats[selectedDeck.name][currentCard.word]) {
            stats[selectedDeck.name][currentCard.word] = { lastAnswers: [] };
        }
        stats[selectedDeck.name][currentCard.word].lastAnswers = checkedDefs;
        saveStats(stats);
        stats = { ...stats }; 
    }


    const cards = selectedDeck.cards;
    currentCard = cards[Math.floor(Math.random() * cards.length)];
    flipped = false;


    gameOver = isGameOver(selectedDeck);
    if (gameOver) currentCard = null;
}

    function flip() {
        flipped = !flipped;
    }

    function resetDeck(deck) {
        if (!deck) return;
        if (stats[deck.name]) {
            delete stats[deck.name];
            saveStats(stats);
            stats = { ...stats };
        }

        if (selectedDeck && selectedDeck.name === deck.name) {
            gameOver = false;
            flipped = false;
            currentCard = null;
            nextCard();
        }
    }

    function changeLang(event) {
        lang = event.target.value;
        localStorage.setItem("flashcardLang", lang);
    }

    function getPreviousAnswers(card) {
        if (!card || !selectedDeck) return null;
        const cardStats = stats[selectedDeck.name]?.[card.word];
        if (!cardStats?.lastAnswers?.length) return null;
        return cardStats.lastAnswers;
    }

    function seenCount(deck) {
        if (!stats[deck.name]) return 0;
        return Object.values(stats[deck.name]).filter(
            s => s.lastAnswers && s.lastAnswers.length > 0
        ).length;
    }
</script>

<main>
    <h1>{labels.title}</h1>
    <div class="lang-switch">
        <label for="lang">{labels.language}</label>
        <select id="lang" on:change={changeLang} bind:value={lang}>
            <option value="fr">FR</option>
            <option value="en">EN</option>
        </select>
    </div>

    {#if !selectedDeck}
        <DeckSelector {decks} {stats} selectDeck={selectDeck} resetDeck={resetDeck} {labels} />

    {:else if gameOver}
        <div class="gameover">
            <h2>{labels.deckCompleted}</h2>
            <p>{labels.deckCompletedText(selectedDeck.cards.length, selectedDeck.name)}</p>
            <button on:click={() => resetDeck(selectedDeck)}>{labels.resetRestart}</button>
            <button on:click={() => { selectedDeck = null; gameOver = false; }}>{labels.backToDecks}</button>
        </div>

    {:else}
        <div class="topbar">
            <span>{labels.cardsSeen(seenCount(selectedDeck), selectedDeck.cards.length)}</span>
            <button class="back" on:click={() => selectedDeck = null}>{labels.back}</button>
        </div>

        {#if currentCard}
            {#key currentCard.word}
                <Card
                    card={currentCard}
                    {flipped}
                    flip={flip}
                    next={nextCard}
                    previousAnswers={getPreviousAnswers(currentCard)}
                    {labels}
                />
            {/key}
        {/if}
    {/if}
</main>

<style>
    main {
        display: flex;
        flex-direction: column;
        align-items: center;
        font-family: system-ui, sans-serif;
        padding: 2em;
        min-height: 100vh;
    }

    h1 {
        margin-bottom: 0.5em;
    }

    .lang-switch {
        display: flex;
        align-items: center;
        gap: 0.6em;
        margin-bottom: 1.2em;
        font-size: 0.9rem;
    }

    .lang-switch select {
        padding: 0.3em 0.6em;
        border-radius: 0.4em;
        border: 1px solid #333;
        background: white;
        cursor: pointer;
    }

    .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        max-width: 520px;
        margin-bottom: 1em;
        font-size: 0.9em;
        opacity: 0.8;
    }

    .back {
        padding: 0.3em 1em;
        cursor: pointer;
        border-radius: 0.5em;
        border: 1px solid #333;
        background: transparent;
        font-size: 0.9rem;
    }

    .gameover {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1em;
        margin-top: 2em;
        text-align: center;
    }

    .gameover button {
        padding: 0.6em 1.5em;
        cursor: pointer;
        border-radius: 0.5em;
        border: 1px solid #333;
        font-size: 1rem;
        background-color: aqua;
        transition: background 0.3s;
    }

    .gameover button:hover {
        background-color: #b2f5f5;
    }
</style>
