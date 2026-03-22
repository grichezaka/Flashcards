<script>
    export let decks;
    export let selectDeck;
    export let stats = {};
    export let resetDeck;
    export let labels;

    function seenCount(deck) {
        if (!stats[deck.name]) return 0;
        return Object.values(stats[deck.name]).filter(
            s => s.lastAnswers && s.lastAnswers.length > 0
        ).length;
    }
</script>

<h2>{labels.chooseDeck}</h2>

<div class="deck-buttons">
    {#each decks as deck}
        <div class="deck-card">
            <button on:click={() => selectDeck(deck)}>
                {deck.name}
            </button>
            <p>{labels.cardsSeen(seenCount(deck), deck.cards.length)}</p>
            <button class="reset" on:click={() => resetDeck(deck)}>{labels.reset}</button>
        </div>
    {/each}
</div>

<style>
    .deck-buttons {
        display: flex;
        gap: 2em;
        flex-wrap: wrap;
        justify-content: center;
        margin-top: 2em;
    }

    .deck-card {
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    button {
        padding: 0.8em 1.5em;
        font-size: 1rem;
        cursor: pointer;
        border-radius: 0.5em;
        border: 1px solid #333;
        background-color: #4CAF50;
        color: white;
        transition: background 0.3s;
        margin-bottom: 0.5em;
    }

    button:hover {
        background-color: #45a049;
    }

    .reset {
        font-size: 0.8rem;
        background-color: #ffe0e0;
        color: #333;
        border-color: #ff8888;
    }

    .reset:hover {
        background-color: #ffcccc;
    }
</style>
