const API_URL = 'https://jsonplaceholder.typicode.com';
const STORAGE_KEY = 'selectedAlbumId';

const albumSelect = document.getElementById('albumSelect');
const searchInput = document.getElementById('searchInput');
const summary = document.getElementById('summary');
const authorCard = document.getElementById('authorCard');
const authorName = document.getElementById('authorName');
const authorUsername = document.getElementById('authorUsername');
const authorEmail = document.getElementById('authorEmail');
const photoCount = document.getElementById('photoCount');
const photosGrid = document.getElementById('photosGrid');

let albums = [];

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

function renderAlbums(list, selectedId) {
  albumSelect.innerHTML = '';

  list.forEach(album => {
    const option = document.createElement('option');
    option.value = album.id;
    option.textContent = `${album.id}. ${album.title}`;
    if (Number(selectedId) === album.id) {
      option.selected = true;
    }
    albumSelect.appendChild(option);
  });
}

function renderAuthor(album, user, total) {
  authorName.textContent = user.name;
  authorUsername.textContent = user.username;
  authorEmail.textContent = user.email;
  photoCount.textContent = total;
  summary.textContent = `Альбом «${album.title}» — автор ${user.name}, фото: ${total}`;
  authorCard.style.display = 'block';
}

function renderPhotos(photos) {
  photosGrid.innerHTML = '';

  photos.forEach(photo => {
    const link = document.createElement('a');
    link.className = 'photo-card';
    link.href = photo.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const img = document.createElement('img');
    img.src = photo.thumbnailUrl;
    img.alt = photo.title;

    const caption = document.createElement('span');
    caption.className = 'photo-title';
    caption.textContent = photo.title;

    link.append(img, caption);
    photosGrid.appendChild(link);
  });
}

async function loadAlbumData(albumId) {
  authorCard.style.display = 'none';
  photosGrid.innerHTML = '';

  const album = albums.find(item => item.id === Number(albumId));
  if (!album) return;

  localStorage.setItem(STORAGE_KEY, album.id);
  summary.textContent = 'Загрузка...';
  summary.style.display = 'block';

  try {
    const [user, photos] = await Promise.all([
      fetchJson(`${API_URL}/users/${album.userId}`),
      fetchJson(`${API_URL}/photos?albumId=${album.id}`)
    ]);

    renderAuthor(album, user, photos.length);
    renderPhotos(photos);
  } catch (error) {
    summary.textContent = `Ошибка: ${error.message}`;
  }
}

async function init() {
  summary.textContent = 'Загрузка...';

  try {
    albums = await fetchJson(`${API_URL}/albums`);
    albumSelect.disabled = false;

    const savedId = localStorage.getItem(STORAGE_KEY);
    const initialId = albums.some(a => a.id === Number(savedId))
      ? Number(savedId)
      : albums[0]?.id;

    renderAlbums(albums, initialId);

    if (initialId) {
      await loadAlbumData(initialId);
    } else {
      summary.style.display = 'none';
    }
  } catch (error) {
    summary.textContent = `Ошибка: ${error.message}`;
  }
}

albumSelect.addEventListener('change', event => {
  loadAlbumData(event.target.value);
});

searchInput.addEventListener('input', event => {
  const query = event.target.value.trim().toLowerCase();
  const filtered = albums.filter(album =>
    album.title.toLowerCase().includes(query)
  );

  renderAlbums(filtered, filtered[0]?.id);

  if (filtered.length > 0) {
    loadAlbumData(filtered[0].id);
  } else {
    authorCard.style.display = 'none';
    photosGrid.innerHTML = '';
    summary.textContent = 'Альбомы не найдены';
  }
});

init();