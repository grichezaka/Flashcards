export async function getDefinitions(word) {
    const cached = localStorage.getItem(`def_${word}`);
    if (cached) return JSON.parse(cached);

    return fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
        .then(res => res.json())
        .then(data => {
            if (!data[0]?.meanings) return ["No definition found"];

            const defs = data[0].meanings.map(m => {
                const def = m.definitions[0].definition;
                return def.length > 80 ? def.slice(0, 80) + '...' : def;
            });

            localStorage.setItem(`def_${word}`, JSON.stringify(defs));
            return defs;
        })
        .catch(error => {
            console.log(error);
            return ["No definition found"];
        });
}
