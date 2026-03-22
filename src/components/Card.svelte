<script>
    import { onMount } from "svelte";
    import { getDefinitions } from "../utils/api.js";

    export let card;
    export let next;
    export let flipped;
    export let flip;
    export let previousAnswers = null;
    export let labels;

    let definitions = [];
    let loading = false;
    let checked = [];

    onMount(async () => {
        loading = true;
        definitions = await getDefinitions(card.word);
        checked = new Array(definitions.length).fill(false);
        loading = false;
    });

    function handleFlip() {
        if (!loading) flip();
    }

    function getCheckedDefinitions() {
        return definitions.filter((_, i) => checked[i]);
    }
</script>

<div class="card-container">
    <div class="card" class:flipped={flipped} on:click={!flipped ? handleFlip : null}>
        <div class="front">
            <h3>{card.word}</h3>
            {#if loading}
                <p class="hint">{labels.loading}</p>
            {:else}
                <p class="hint">{labels.clickReveal}</p>
            {/if}
        </div>
        <div class="back">
            <p class="instruction">{labels.instruction}</p>
            <ul>
                {#each definitions as def, i}
                    <li class:known={checked[i]}>
                        <label>
                            <input type="checkbox" bind:checked={checked[i]} />
                            {def}
                        </label>
                        {#if previousAnswers}
                            <span class="prev">
                                {previousAnswers[i] ? labels.prevKnown : labels.prevMissed}
                            </span>
                        {/if}
                    </li>
                {/each}
            </ul>
        </div>
    </div>
</div>

<div class="actions">
    {#if flipped}
        <button class="next-button" on:click={() => next(getCheckedDefinitions())}>
            {labels.nextCard}
        </button>
    {/if}
</div>

<style>
    .card-container {
        display: flex;
        justify-content: center;
        align-items: center;
        width: min(88vw, 460px);
        height: min(62vh, 360px);
        margin: 0 auto;
        perspective: 1000px;
    }

    .card {
        cursor: pointer;
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.5s;
        border-radius: 1em;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
    }

    .card.flipped {
        transform: rotateY(180deg);
    }

    .front, .back {
        position: absolute;
        width: 100%;
        height: 100%;
        backface-visibility: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        border-radius: 1em;
        border: 1px solid #ccc;
        padding: 1.5em;
        box-sizing: border-box;
        background-color: #1a1a2e;
        background-image:
            radial-gradient(#2a2a4e 0.9em, transparent 1em),
            repeating-radial-gradient(#2a2a4e 0, #2a2a4e 0.4em, transparent 0.5em, transparent 2em, #2a2a4e 2.1em, #2a2a4e 2.5em, transparent 2.6em, transparent 5em);
        background-size: 3em 3em, 9em 9em;
        color: white;
    }

    .back {
        transform: rotateY(180deg);
        align-items: flex-start;
        overflow-y: auto;
        cursor: default;
    }

    .front h3 {
        font-size: 2em;
        margin: 0;
    }

    .hint {
        font-size: 0.8em;
        opacity: 0.6;
        margin-top: 0.5em;
    }

    .instruction {
        font-size: 0.85em;
        opacity: 0.8;
        margin-bottom: 0.5em;
    }

    ul {
        list-style: none;
        padding: 0;
        margin: 0;
        width: 100%;
    }

    li {
        margin-bottom: 0.8em;
        font-size: 0.85em;
        line-height: 1.4;
    }

    li.known {
        opacity: 0.6;
        text-decoration: line-through;
    }

    label {
        display: flex;
        align-items: flex-start;
        gap: 0.5em;
        cursor: pointer;
    }

    .prev {
        display: block;
        font-size: 0.75em;
        opacity: 0.7;
        margin-top: 0.2em;
        margin-left: 1.5em;
    }

    .actions {
        display: flex;
        justify-content: center;
        margin-top: 1em;
    }

    .next-button {
        padding: 0.6em 2em;
        cursor: pointer;
        border-radius: 0.5em;
        border: 1px solid #333;
        background-color: aqua;
        font-size: 1rem;
        transition: background 0.3s;
    }

    .next-button:hover {
        background-color: #b2f5f5;
    }
</style>
