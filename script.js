// Elementos do DOM
const audio = document.getElementById('audio');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const title = document.getElementById('title');
const artist = document.getElementById('artist');
const cover = document.getElementById('cover');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const playlistEl = document.getElementById('playlist');
const searchInput = document.getElementById('search-input');
const searchStatus = document.getElementById('search-status');
const favoriteBtn = document.getElementById('favorite-btn');
const volumeSlider = document.getElementById('volume-slider');
const volumeIcon = document.getElementById('volume-icon');
const themeToggle = document.getElementById('theme-toggle');

// Estado
let songs = [];
let songIndex = 0;
let isPlaying = false;
let favorites = JSON.parse(localStorage.getItem('soundpulse_favorites')) || [];

// Restaura volume
const savedVolume = localStorage.getItem('soundpulse_volume');
if (savedVolume !== null) {
  audio.volume = parseFloat(savedVolume);
  volumeSlider.value = savedVolume;
}

// 1. Busca Músicas Reais via iTunes API
async function fetchSongs(query = 'Daft Punk') {
  try {
    searchStatus.innerText = 'Buscando...';
    const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=10`);
    
    if (!response.ok) throw new Error('Erro na requisição');
    
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      searchStatus.innerText = 'Sem resultados';
      return;
    }

    // Mapeia garantindo HTTPS na URL da música
    songs = data.results.filter(item => item.previewUrl).map(item => ({
      id: item.trackId,
      title: item.trackName,
      artist: item.artistName,
      src: item.previewUrl.replace('http://', 'https://'), // Garante HTTPS
      cover: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '400x400bb').replace('http://', 'https://') : 'https://picsum.photos/300/300'
    }));

    songIndex = 0;
    renderPlaylist();
    loadSong(songs[songIndex], false);
    searchStatus.innerText = `${songs.length} faixas`;

  } catch (error) {
    console.error('Erro ao buscar dados:', error);
    searchStatus.innerText = 'Erro ao carregar';
  }
}

// 2. Carrega a Música no Elemento Audio
function loadSong(song, shouldPlay = true) {
  if (!song) return;

  title.innerText = song.title;
  artist.innerText = song.artist;
  
  // Define a nova fonte do elemento <audio>
  audio.src = song.src;
  audio.load(); // Força o elemento a carregar a nova mídia

  cover.src = song.cover;

  checkFavoriteStatus(song.id);
  updatePlaylistHighlight();
  setupMediaSession(song);

  progressBar.style.width = '0%';
  currentTimeEl.innerText = '0:00';
  durationEl.innerText = '0:00';

  if (shouldPlay) {
    playSong();
  } else {
    pauseSong();
  }
}

// Media Session API
function setupMediaSession(song) {
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: song.artist,
      artwork: [{ src: song.cover, sizes: '512x512', type: 'image/jpeg' }]
    });

    navigator.mediaSession.setActionHandler('play', playSong);
    navigator.mediaSession.setActionHandler('pause', pauseSong);
    navigator.mediaSession.setActionHandler('previoustrack', prevSong);
    navigator.mediaSession.setActionHandler('nexttrack', nextSong);
  }
}

// Play / Pause
function playSong() {
  audio.play().then(() => {
    isPlaying = true;
    playBtn.querySelector('i').className = 'fas fa-pause';
  }).catch(err => {
    console.warn('Bloqueio do navegador ou erro ao reproduzir:', err);
    isPlaying = false;
    playBtn.querySelector('i').className = 'fas fa-play';
  });
}

function pauseSong() {
  audio.pause();
  isPlaying = false;
  playBtn.querySelector('i').className = 'fas fa-play';
}

function prevSong() {
  if (songs.length === 0) return;
  songIndex = (songIndex - 1 + songs.length) % songs.length;
  loadSong(songs[songIndex], true);
}

function nextSong() {
  if (songs.length === 0) return;
  songIndex = (songIndex + 1) % songs.length;
  loadSong(songs[songIndex], true);
}

// Atualizar barra de tempo
function updateProgress(e) {
  const { duration, currentTime } = e.srcElement;
  if (isNaN(duration) || !duration) return;

  const progressPercent = (currentTime / duration) * 100;
  progressBar.style.width = `${progressPercent}%`;

  const formatTime = time => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  currentTimeEl.innerText = formatTime(currentTime);
  durationEl.innerText = formatTime(duration);
}

function setProgress(e) {
  const width = this.clientWidth;
  const clickX = e.offsetX;
  if (audio.duration) {
    audio.currentTime = (clickX / width) * audio.duration;
  }
}

// Favoritos
function toggleFavorite() {
  const currentSong = songs[songIndex];
  if (!currentSong) return;

  const index = favorites.findIndex(fav => fav.id === currentSong.id);

  if (index === -1) {
    favorites.push(currentSong);
    favoriteBtn.classList.add('active');
  } else {
    favorites.splice(index, 1);
    favoriteBtn.classList.remove('active');
  }

  localStorage.setItem('soundpulse_favorites', JSON.stringify(favorites));
}

function checkFavoriteStatus(songId) {
  const isFav = favorites.some(fav => fav.id === songId);
  favoriteBtn.classList.toggle('active', isFav);
}

// Renderizar Lista na tela
function renderPlaylist() {
  playlistEl.innerHTML = '';
  songs.forEach((song, index) => {
    const li = document.createElement('li');
    // textContent em vez de innerHTML: o texto vem da API e nunca é interpretado como HTML
    const titleEl = document.createElement('span');
    titleEl.textContent = song.title;
    const artistEl = document.createElement('small');
    artistEl.textContent = song.artist;
    li.append(titleEl, ' ', artistEl);
    
    // Clique na lista troca a música diretamente
    li.addEventListener('click', () => {
      songIndex = index;
      loadSong(songs[songIndex], true);
    });
    playlistEl.appendChild(li);
  });
}

function updatePlaylistHighlight() {
  const items = playlistEl.querySelectorAll('li');
  items.forEach((item, index) => {
    item.classList.toggle('active', index === songIndex);
  });
}

// Volume
volumeSlider.addEventListener('input', (e) => {
  const value = e.target.value;
  audio.volume = value;
  localStorage.setItem('soundpulse_volume', value);
  volumeIcon.className = value == 0 ? 'fas fa-volume-mute' : value < 0.5 ? 'fas fa-volume-down' : 'fas fa-volume-up';
});

// Tema Dark / Light
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  const isLight = document.body.classList.contains('light-theme');
  themeToggle.querySelector('i').className = isLight ? 'fas fa-moon' : 'fas fa-sun';
});

// Busca com enter ou após parar de digitar
let searchTimeout;
searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  const query = e.target.value.trim();
  if (query.length > 2) {
    searchTimeout = setTimeout(() => fetchSongs(query), 600);
  }
});

// Listeners do Player
playBtn.addEventListener('click', () => (isPlaying ? pauseSong() : playSong()));
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', nextSong);
progressContainer.addEventListener('click', setProgress);
favoriteBtn.addEventListener('click', toggleFavorite);

// Inicialização
fetchSongs('Daft Punk');