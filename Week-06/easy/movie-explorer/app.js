const $ = id => document.getElementById(id);
let movies = [];
let sorted = false;
$('search').onclick = async () => {
  const key = $('key').value.trim();
  if (!key) { $('status').textContent = 'Enter your TMDB API key to search movies.'; return; }
  const count = Math.min(20, Math.max(1, Number($('count').value) || 8));
  $('status').textContent = 'Searching…'; $('movies').replaceChildren();
  try {
    const response = await fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${encodeURIComponent(key)}&with_genres=${$('genre').value}&sort_by=popularity.desc&page=1`);
    if (!response.ok) throw new Error('Unable to load movies. Check your API key or try again later.');
    const data = await response.json();
    movies = (data.results || []).slice(0, count);
    if (!movies.length) throw new Error('No movies found for this genre.');
    sorted = false; $('sort').disabled = false; $('sort').textContent = 'Sort by rating: off';
    render(); $('status').textContent = `Showing ${movies.length} movies.`;
  } catch (error) { $('status').textContent = error.message || 'Unable to load movies.'; }
};
function render() {
  const list = [...movies];
  if (sorted) list.sort((a, b) => b.vote_average - a.vote_average);
  $('movies').innerHTML = list.map(movie => `<article class="movie"><img src="${movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : ''}" alt="${movie.title}"><div><span>${(movie.release_date || '').slice(0,4)}</span><h2>${movie.title}</h2><b>★ ${Number(movie.vote_average || 0).toFixed(1)}</b><p>${movie.overview || 'No overview available.'}</p></div></article>`).join('');
}
$('sort').onclick = () => { sorted = !sorted; $('sort').textContent = `Sort by rating: ${sorted ? 'on' : 'off'}`; render(); };
