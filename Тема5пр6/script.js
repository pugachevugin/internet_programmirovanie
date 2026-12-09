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

function renderAlbums(list, selectedId) {
  albumSelect.innerHTML = '';

  list.forEach(album => {
    const option = document.createElement('option');
    option.value = album.id;
    option.textContent = album.title;
    if (Number(selectedId) === album.id) {
      option.selected = true;
    }
    albumSelect.appendChild(option);
  });
}

function renderAuthor(user, total) {
  authorName.textContent = user.name;
  authorUsername.textContent = user.username;
  authorEmail.textContent = user.email;
  photoCount.textContent = total;
  summary.textContent = `Автор: ${user.name} — ${total} фотографий`;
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

  summary.textContent = 'Загрузка...';
  summary.style.display = 'block';

  const [user, photos] = await Promise.all([
    fetch(`https://jsonplaceholder.typicode.com/users/${album.userId}`).then(r => r.json()),
    fetch(`https://jsonplaceholder.typicode.com/photos?albumId=${album.id}`).then(r => r.json())
  ]);

  renderAuthor(user, photos.length);
  renderPhotos(photos);
}

async function init() {
  summary.textContent = 'Загрузка...';

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/albums');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    albums = await response.json();
    albumSelect.disabled = false;

    const firstId = albums[0]?.id;
    renderAlbums(albums, firstId);

    if (firstId) {
      await loadAlbumData(firstId);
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