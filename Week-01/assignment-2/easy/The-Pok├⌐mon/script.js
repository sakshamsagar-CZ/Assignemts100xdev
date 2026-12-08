const form = document.querySelector('#filters');
const cards = document.querySelector('#cards');
const status = document.querySelector('#status');

form.addEventListener('submit', async event => {
  event.preventDefault();
  cards.replaceChildren();
  status.textContent = 'Finding Pokémon…';
  const count = Math.min(24, Math.max(1, Number(document.querySelector('#count').value) || 8));
  const type = document.querySelector('#type').value;

  try {
    let candidates;
    if (type === 'all') {
      candidates = Array.from({ length: 24 }, () => Math.floor(Math.random() * 1010) + 1);
    } else {
      const typeData = await fetch(`https://pokeapi.co/api/v2/type/${encodeURIComponent(type)}`).then(response => {
        if (!response.ok) throw new Error('Unable to load this Pokémon type');
        return response.json();
      });
      candidates = typeData.pokemon.map(entry => Number(entry.pokemon.url.split('/').filter(Boolean).pop()));
      candidates.sort(() => Math.random() - 0.5);
      candidates = candidates.slice(0, count);
    }

    const ids = type === 'all' ? candidates.slice(0, count) : candidates;
    const data = await Promise.all(ids.map(async id => {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
      if (!response.ok) throw new Error(`Unable to load Pokémon #${id}`);
      return response.json();
    }));

    for (const pokemon of data) {
      const card = document.createElement('article');
      card.className = 'card';
      const image = document.createElement('img');
      image.src = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;
      image.alt = pokemon.name;
      const title = document.createElement('h2'); title.textContent = pokemon.name;
      const number = document.createElement('small'); number.textContent = `#${String(pokemon.id).padStart(3, '0')}`;
      const tags = document.createElement('div');
      pokemon.types.forEach(({ type: itemType }) => { const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = itemType.name; tags.append(tag); });
      card.append(image, title, number, tags);
      cards.append(card);
    }
    status.textContent = `Showing ${data.length} Pokémon${type === 'all' ? '' : ` with the ${type} type`}.`;
  } catch (error) {
    status.textContent = error.message || 'Unable to load Pokémon. Check your connection and try again.';
  }
});
form.requestSubmit();
