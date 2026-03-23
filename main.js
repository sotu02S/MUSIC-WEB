/* 
 * LoveFlow Core Logic - Enhanced Version
 * Handles Audio Playback, UI Updates, Search, Queue, Favorites, and Theme
 */

// --- 1. Data Source (Supabase Storage) ---
const SUPABASE_BASE = 'https://obfpzetgbnulrlehjhxr.supabase.co/storage/v1/object/public/music';
const COVERS_URL = `${SUPABASE_BASE}/covers`;
const SONGS_URL = `${SUPABASE_BASE}/songs`;

const songDatabase = [
    { id: 1, title: 'Mann Mera', artist: 'Gajendra Verma', album: 'Table No. 21', duration: '3:54', cover: `${COVERS_URL}/MANN MERA.webp`, src: `${SONGS_URL}/Mann Mera - Official Video _ Table No 21 _ Rajeev Khandelwal & Tina Desai _ Gajendra Verma - (320 Kbps).mp3` },
    { id: 2, title: 'Khat', artist: 'Navjot Ahuja', album: 'Singles', duration: '4:56', cover: `${COVERS_URL}/khat.webp`, src: `${SONGS_URL}/Navjot Ahuja - Khat (Official Audio).mp3` },
    { id: 3, title: 'Shayad', artist: 'Arijit Singh', album: 'Love Aaj Kal', duration: '3:10', cover: `${COVERS_URL}/SAYAD.webp`, src: `${SONGS_URL}/Shayad - Love Aaj Kal _ Kartik _ Sara _ Arushi _ Pritam _ Arijit Singh - (320 Kbps).mp3` },
    { id: 4, title: 'Finding Her (Female)', artist: 'Tanishka Bahl', album: 'UR Debut', duration: '3:26', cover: `${COVERS_URL}/FINDING HER FEMALE.jpg`, src: `${SONGS_URL}/Kushagra, Tanishka Bahl, Bharath, Saaheal - Finding Her (Female Version) (Lyrics).mp3` },
    { id: 5, title: 'Finding Her (Male)', artist: 'Kushagra', album: 'UR Debut', duration: '3:32', cover: `${COVERS_URL}/FINDING HER MALE.jpg`, src: `${SONGS_URL}/Finding Her (Jana Mere Sawalon Ka Manzar Tu) _ Kushagra _ Vanshika _ Bharath _ Karan Maini _UR Debut.mp3` },
    { id: 6, title: 'Barbaad (Female)', artist: 'The Rish and Jubin Nautiyal', album: 'Saiyaara', duration: '2:08', cover: `${COVERS_URL}/Barbaad.webp`, src: `${SONGS_URL}/Barbaad Reprise - Female _ Full Song Audio _ Saiyaara _ The Rish, Shilpa Rao.mp3` },
    { id: 7, title: 'Heer', artist: 'Ali & Shjr, Ali Raza, and Haider Ali', album: 'Heer - Single', duration: '4:08', cover: `${COVERS_URL}/HEER.jpg`, src: `${SONGS_URL}/HEER.mp3` },
    { id: 8, title: 'ISHQ', artist: 'Amir Ameer, Faheem Abdullah, and Rauhan Malik', album: 'Lost Found', duration: '3:48', cover: `${COVERS_URL}/ISHQ.jpg`, src: `${SONGS_URL}/Ishq Official Lyrical Video.mp3` },
    { id: 9, title: 'Afsos', artist: 'Anuv Jain & AP Dhillon', album: 'Afsos - Single', duration: '3:11', cover: `${COVERS_URL}/AFSOS.webp`, src: `${SONGS_URL}/Anuv Jain - AFSOS ft. AP Dhillon.mp3` },
    { id: 10, title: 'Bishakto Manush', artist: 'Fossils and Rupam Islam', album: 'Fossils', duration: '4:27', cover: `${COVERS_URL}/BISAKTO MANUSH.jpg`, src: `${SONGS_URL}/Bishakto Manush.mp3` },
    { id: 11, title: 'Long Distance Love', artist: 'Ankan X Arfin', album: 'Coke Studio Bangla', duration: '4:45', cover: `${COVERS_URL}/Long-Distance-Love-Coke-Studio-Bangla-Bengali-2025-20250909053639-500x500.jpg`, src: `${SONGS_URL}/Long Distance Love.mp3` },
    { id: 12, title: 'কেমনে চিনিবো তোমারে', artist: 'Rishi Panda', album: 'Kemone Chinibo Tomare-Rishi Panda', duration: '5:08', cover: `${COVERS_URL}/kemone chinibo tomare.webp`, src: `${SONGS_URL}/Kemone Chinibo Tomare.mp3` }
];

// --- 2. State Management ---
const state = {
    currentSongIndex: 0,
    isPlaying: false,
    queue: [...songDatabase],
    currentContext: [...songDatabase],
    isShuffle: false,
    isRepeat: 0,
    volume: 0.8,
    favorites: JSON.parse(localStorage.getItem('favorites')) || [],
    recentlyPlayed: JSON.parse(localStorage.getItem('recentlyPlayed')) || [],
    theme: localStorage.getItem('theme') || 'dark',
    currentPage: 'home'
};

// --- 3. DOM Elements ---
const getDOMElement = (id) => document.getElementById(id) || null;
const getQueryElement = (selector) => document.querySelector(selector) || null;

const audio = getDOMElement('audioPlayer');
const playPauseBtn = getDOMElement('playPauseBtn');
const prevBtn = getDOMElement('prevBtn');
const nextBtn = getDOMElement('nextBtn');
const shuffleBtn = getDOMElement('shuffleBtn');
const repeatBtn = getDOMElement('repeatBtn');
const progressBar = getDOMElement('progressBar');
const currentTimeEl = getDOMElement('currentTime');
const durationEl = getDOMElement('duration');
const trackListContainer = getDOMElement('trackList');
const volumeSlider = getQueryElement('.volume-slider');
const currentTitle = getDOMElement('currentTitle');
const currentArtist = getDOMElement('currentArtist');
const currentArt = getDOMElement('currentArt');
const searchInput = getDOMElement('searchInput');
const themeToggleBtn = getDOMElement('themeToggleBtn');
const shortcutsModal = getDOMElement('shortcutsModal');
const closeShortcutsBtn = getDOMElement('closeShortcutsBtn');
const sidebar = getDOMElement('sidebar');
const mobileBackdrop = getDOMElement('mobileBackdrop');

// --- 3b. IMAGE HELPER FUNCTION ---
function getCoverImagePath(coverFilename) {
    return coverFilename;
}

// Fallback SVG music note - reuse as data URI
const FALLBACK_IMAGE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23282828" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" font-size="50" fill="%231DB954" text-anchor="middle" dy=".3em"%3E♫%3C/text%3E%3C/svg%3E';

function createImageWithFallback(src, alt, className = '', lazyLoad = true) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    if (className) img.className = className;

    // Enable lazy loading
    if (lazyLoad && 'loading' in img) {
        img.loading = 'lazy';
    }

    img.onerror = function() {
        // Fallback: use a placeholder SVG
        this.src = FALLBACK_IMAGE;
        this.onerror = null; // Prevent infinite loop
    };
    return img;
}

// --- 3c. TICKER SCROLL HELPER ---
function updateMarquee(element) {
    if (!element) return;
    // Reset: remove ticker markup, restore original text
    element.classList.remove('ticker-active');
    element.style.removeProperty('--ticker-duration');
    const existing = element.querySelector('.ticker-inner');
    if (existing) {
        element.textContent = element.getAttribute('data-text') || element.textContent;
    }
    requestAnimationFrame(() => {
        if (element.scrollWidth > element.clientWidth) {
            const text = element.textContent;
            element.setAttribute('data-text', text);
            // Create ticker inner with duplicated text for seamless loop
            const span = document.createElement('span');
            span.className = 'ticker-inner';
            span.textContent = text + '\u00A0\u00A0\u00A0\u2022\u00A0\u00A0\u00A0' + text + '\u00A0\u00A0\u00A0\u2022\u00A0\u00A0\u00A0';
            element.textContent = '';
            element.appendChild(span);
            // Calculate duration based on text length for consistent speed
            const duration = Math.max(6, span.scrollWidth / 50);
            element.style.setProperty('--ticker-duration', `${duration}s`);
            element.classList.add('ticker-active');
        }
    });
}

// --- 4. LOCAL STORAGE HELPERS ---
function saveFavorites() {
    localStorage.setItem('favorites', JSON.stringify(state.favorites));
}

function addToFavorites(songId) {
    if (!state.favorites.includes(songId)) {
        state.favorites.push(songId);
        saveFavorites();
    }
}

function removeFromFavorites(songId) {
    state.favorites = state.favorites.filter(id => id !== songId);
    saveFavorites();
}

function addToRecentlyPlayed(songId) {
    const filtered = state.recentlyPlayed.filter(id => id !== songId);
    state.recentlyPlayed = [songId, ...filtered].slice(0, 10);
    localStorage.setItem('recentlyPlayed', JSON.stringify(state.recentlyPlayed));
}

// --- 5. THEME MANAGEMENT ---
function initTheme() {
    if (!themeToggleBtn) return;
    if (state.theme === 'light') {
        document.body.classList.add('light-theme');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', state.theme);
    document.body.classList.toggle('light-theme');
    if (themeToggleBtn) {
        themeToggleBtn.innerHTML = state.theme === 'light' 
            ? '<i class="fa-solid fa-sun"></i>' 
            : '<i class="fa-solid fa-moon"></i>';
    }
}

// --- 5b. SIDEBAR MENU MANAGEMENT ---
function isMobileView() {
    return window.innerWidth <= 768;
}

function toggleMobileMenu(e) {
    if (e) e.stopPropagation();
    if (!sidebar || !mobileBackdrop) return;
    const isOpen = sidebar.classList.contains('sidebar-open') || sidebar.classList.contains('mobile-visible');
    if (isOpen) {
        closeMobileMenu();
    } else {
        sidebar.classList.add('sidebar-open', 'mobile-visible');
        sidebar.classList.remove('sidebar-collapsed', 'mobile-hidden');
        mobileBackdrop.classList.add('active');
        if (isMobileView()) document.body.classList.add('menu-open');
    }
}

function closeMobileMenu() {
    if (!sidebar || !mobileBackdrop) return;
    sidebar.classList.remove('sidebar-open', 'mobile-visible');
    sidebar.classList.add('sidebar-collapsed', 'mobile-hidden');
    mobileBackdrop.classList.remove('active');
    document.body.classList.remove('menu-open');
}

function initMobileMenu() {
    if (!sidebar || !mobileBackdrop) return;
    // On desktop (>1024px), sidebar is always visible via CSS — skip collapse
    if (window.innerWidth > 1024) return;
    sidebar.classList.remove('mobile-visible', 'sidebar-open');
    sidebar.classList.add('mobile-hidden', 'sidebar-collapsed');
    mobileBackdrop.classList.remove('active');
    document.body.classList.remove('menu-open');
}

// --- 6. PAGE NAVIGATION ---
function showPage(pageName) {
    document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
    const page = getDOMElement(`${pageName}Page`);
    if (page) page.classList.add('active');
    state.currentPage = pageName;
    closeMobileMenu();

    // Hide global UI elements when on Now Playing page
    document.body.classList.toggle('hide-global-ui', pageName === 'nowPlaying');

    // Update sidebar nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
        const link = item.querySelector('a[data-page]');
        if (link) {
            item.classList.toggle('active', link.dataset.page === pageName);
        }
    });

    // Update mobile bottom nav active state
    const mobileBottomNav = getDOMElement('mobileBottomNav');
    if (mobileBottomNav) {
        mobileBottomNav.querySelectorAll('.bottom-nav-item').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.page === pageName);
        });
    }

    // Re-trigger scroll reveals for newly active content sections
    if (window.revealObserver) {
        page?.querySelectorAll('.content-section:not(.revealed)').forEach(section => {
            window.revealObserver.observe(section);
        });
    }

    if (pageName === 'queue') renderQueuePage();
    if (pageName === 'favorites') renderFavoritesPage();
    if (pageName === 'nowPlaying') renderNowPlayingPage();
}

// --- 7. RENDER FUNCTIONS ---
function renderTrackList(tracks) {
    if (!trackListContainer) {
        console.error('trackListContainer not found');
        return;
    }
    
    trackListContainer.innerHTML = '';

    if (!tracks || tracks.length === 0) {
        trackListContainer.innerHTML = '<div class="empty-state-text">No tracks found.</div>';
        console.warn('No tracks to render');
        return;
    }

    console.log('Rendering', tracks.length, 'tracks');
    
    tracks.forEach((song, index) => {
        if (!song) {
            console.warn('Invalid song at index', index);
            return;
        }

        const row = document.createElement('div');
        row.classList.add('track-row');
        row.dataset.songId = song.id;
        row.style.setProperty('--row-index', index);
        const currentSong = state.queue[state.currentSongIndex];

        if (song.id === currentSong?.id) {
            row.classList.add('active', 'now-playing');
            if (!state.isPlaying) row.classList.add('paused');
        }

        const isFavorited = state.favorites.includes(song.id);

        row.innerHTML = `
            <div class="track-num">
                <span class="num-text">${index + 1}</span>
                <div class="now-playing-eq">
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                </div>
                <i class="fa-solid fa-play play-icon"></i>
            </div>
            <div class="track-cover">
                <img src="${getCoverImagePath(song.cover)}" alt="${song.title}" class="cover-img" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
            </div>
            <div class="track-info">
                <div class="track-text">
                    <h4 class="track-title">${song.title}</h4>
                    <span class="track-artist">${song.artist}</span>
                </div>
            </div>
            <div class="track-album">${song.album}</div>
            <div class="track-duration">${song.duration}</div>
            <div class="track-actions">
                <button class="track-action-btn like-btn ${isFavorited ? 'liked' : ''}" data-song-id="${song.id}">
                    <i class="fa-${isFavorited ? 'solid' : 'regular'} fa-heart"></i>
                </button>
                <button class="track-action-btn share-btn" data-song-id="${song.id}">
                    <i class="fa-solid fa-share-nodes"></i>
                </button>
            </div>
        `;

        row.addEventListener('click', (e) => {
            if (!e.target.closest('.track-actions')) {
                const queueIndex = state.queue.findIndex(s => s.id === song.id);
                if (queueIndex !== -1) {
                    console.log('Playing song:', song.title);
                    loadSong(queueIndex);
                }
            }
        });

        const likeBtn = row.querySelector('.like-btn');
        likeBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(song.id, likeBtn);
        });

        const shareBtn = row.querySelector('.share-btn');
        shareBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            shareSong(song);
        });

        trackListContainer.appendChild(row);
    });
    
    console.log('Finished rendering', tracks.length, 'tracks');
}

function renderAlbumGrid(tracks, containerId) {
    const container = getDOMElement(containerId);
    if (!container) return;
    container.innerHTML = '';

    tracks.slice(0, 6).forEach((song, index) => {
        const card = document.createElement('div');
        card.classList.add('album-card-extended');
        card.style.setProperty('--card-index', index);
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${song.title} by ${song.artist}`);
        
        card.innerHTML = `
            <div class="album-cover-square">
                <img src="${getCoverImagePath(song.cover)}" alt="${song.title}" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
            </div>
            <div class="album-meta">
                <h3>${song.title}</h3>
                <p>${song.artist}</p>
            </div>
        `;
        
        card.addEventListener('click', () => {
            const queueIndex = state.queue.findIndex(s => s.id === song.id);
            if (queueIndex !== -1) loadSong(queueIndex);
        });
        
        // Keyboard support
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.code === 'Space') {
                e.preventDefault();
                const queueIndex = state.queue.findIndex(s => s.id === song.id);
                if (queueIndex !== -1) loadSong(queueIndex);
            }
        });
        
        container.appendChild(card);
    });
}

function renderQueuePage() {
    const queueList = getDOMElement('queueList');
    const nowPlayingCard = getDOMElement('nowPlayingCard');

    if (!queueList || !nowPlayingCard) return;

    const currentSong = state.queue[state.currentSongIndex];
    nowPlayingCard.innerHTML = `
        <img src="${getCoverImagePath(currentSong.cover)}" alt="${currentSong.title}" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
        <div class="now-playing-info">
            <h4>${currentSong.title}</h4>
            <p>${currentSong.artist}</p>
        </div>
    `;

    queueList.innerHTML = '';
    const upNext = state.queue.slice(state.currentSongIndex + 1, state.currentSongIndex + 6);

    if (upNext.length === 0) {
        queueList.innerHTML = '<p class="empty-state-text">End of queue</p>';
        return;
    }

    upNext.forEach((song, index) => {
        const item = document.createElement('div');
        item.classList.add('queue-item');
        item.style.setProperty('--row-index', index);
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        
        item.innerHTML = `
            <div class="queue-item-num">#${index + 1}</div>
            <img src="${getCoverImagePath(song.cover)}" alt="${song.title}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
            <div class="queue-item-info">
                <h5>${song.title}</h5>
                <p>${song.artist}</p>
            </div>
        `;
        item.addEventListener('click', () => {
            const idx = state.queue.findIndex(s => s.id === song.id);
            if (idx !== -1) loadSong(idx);
        });
        
        // Keyboard support
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.code === 'Space') {
                e.preventDefault();
                const idx = state.queue.findIndex(s => s.id === song.id);
                if (idx !== -1) loadSong(idx);
            }
        });
        
        queueList.appendChild(item);
    });
}

function renderFavoritesPage() {
    const favoritesList = getDOMElement('favoritesList');
    if (!favoritesList) return;

    favoritesList.innerHTML = '';
    
    try {
        const favoriteTracks = state.favorites
            .map(id => songDatabase.find(s => s.id === id))
            .filter(Boolean);

        if (favoriteTracks.length === 0) {
            favoritesList.innerHTML = '<p class="empty-state-text">No favorites yet. Add your favorite tracks!</p>';
            return;
        }

        favoriteTracks.forEach((song, index) => {
            const item = document.createElement('div');
            item.classList.add('favorite-track-item');
            item.style.setProperty('--row-index', index);
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            
            item.innerHTML = `
                <img src="${getCoverImagePath(song.cover)}" alt="${song.title}" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
                <div class="favorite-info">
                    <h5>${song.title}</h5>
                    <p>${song.artist}</p>
                </div>
                <i class="fa-solid fa-heart favorite-heart"></i>
            `;
            
            item.addEventListener('click', () => {
                const idx = state.queue.findIndex(s => s.id === song.id);
                if (idx !== -1) loadSong(idx);
            });
            
            // Keyboard support
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.code === 'Space') {
                    e.preventDefault();
                    const idx = state.queue.findIndex(s => s.id === song.id);
                    if (idx !== -1) loadSong(idx);
                }
            });
            
            favoritesList.appendChild(item);
        });
    } catch (error) {
        console.error('Error rendering favorites:', error);
        favoritesList.innerHTML = '<p class="empty-state-text">Error loading favorites</p>';
    }
}

function renderNowPlayingPage() {
    const container = getDOMElement('nowPlayingPage');
    if (!container) return;

    const currentSong = state.queue[state.currentSongIndex];
    if (!currentSong) return;

    // Update main display
    const npTitle = getDOMElement('npTitle');
    const npArtist = getDOMElement('npArtist');
    const npAlbum = getDOMElement('npAlbum');
    const npAlbumArt = getDOMElement('npAlbumArt');
    const npFavoriteBtn = getDOMElement('npFavoriteBtn');
    const npQueueList = getDOMElement('npQueueList');

    if (npTitle) npTitle.textContent = currentSong.title;
    if (npArtist) npArtist.textContent = currentSong.artist;
    if (npAlbum) npAlbum.textContent = currentSong.album;
    if (npAlbumArt) {
        npAlbumArt.src = getCoverImagePath(currentSong.cover);
        npAlbumArt.loading = 'lazy';
    }

    // Update favorite button
    const isFavorited = state.favorites.includes(currentSong.id);
    if (npFavoriteBtn) {
        npFavoriteBtn.classList.toggle('favorited', isFavorited);
        const icon = npFavoriteBtn.querySelector('i');
        if (icon) {
            icon.className = isFavorited ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
        }
    }

    // Render up next queue
    if (npQueueList) {
        npQueueList.innerHTML = '';
        const upNext = state.queue.slice(state.currentSongIndex + 1, state.currentSongIndex + 4);

        if (upNext.length === 0) {
            npQueueList.innerHTML = '<p class="queue-empty">End of queue</p>';
        } else {
            upNext.forEach((song, index) => {
                const queueItem = document.createElement('div');
                queueItem.classList.add('np-queue-item');
                queueItem.style.setProperty('--row-index', index);
                queueItem.innerHTML = `
                    <div class="np-queue-item-num">${index + 1}</div>
                    <img src="${getCoverImagePath(song.cover)}" alt="${song.title}" class="np-queue-item-cover" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
                    <div class="np-queue-item-info">
                        <p class="np-queue-item-title">${song.title}</p>
                        <p class="np-queue-item-artist">${song.artist}</p>
                    </div>
                `;
                queueItem.addEventListener('click', () => loadSong(state.currentSongIndex + index + 1));
                npQueueList.appendChild(queueItem);
            });
        }
    }
}

function renderSearchResults(query) {
    const searchResults = getDOMElement('searchResults');
    if (!searchResults) return;

    const results = songDatabase.filter(song =>
        song.title.toLowerCase().includes(query.toLowerCase()) ||
        song.artist.toLowerCase().includes(query.toLowerCase()) ||
        song.album.toLowerCase().includes(query.toLowerCase())
    );

    searchResults.innerHTML = '';

    if (results.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'search-result-empty';
        const icon = document.createElement('i');
        icon.className = 'fa-solid fa-circle-notch';
        const p = document.createElement('p');
        p.textContent = `No results for "${query}"`;
        emptyDiv.appendChild(icon);
        emptyDiv.appendChild(p);
        searchResults.appendChild(emptyDiv);
        return;
    }

    results.forEach((song, index) => {
        const card = document.createElement('div');
        card.classList.add('album-card-extended');
        card.style.setProperty('--card-index', index);
        card.innerHTML = `
            <div class="album-cover-square">
                <img src="${getCoverImagePath(song.cover)}" alt="${song.title}" loading="lazy" onerror="this.src='${FALLBACK_IMAGE}'">
            </div>
            <div class="album-meta">
                <h3>${song.title}</h3>
                <p>${song.artist}</p>
                <p style="font-size: 0.75rem; color: var(--text-muted);">${song.album}</p>
            </div>
        `;
        card.addEventListener('click', () => {
            const idx = state.queue.findIndex(s => s.id === song.id);
            if (idx !== -1) loadSong(idx);
        });
        searchResults.appendChild(card);
    });
}


// --- 8. PLAYER FUNCTIONS ---
function loadSong(index) {
    if (typeof index !== 'number' || index < 0 || index >= state.queue.length) {
        console.warn('Invalid song index:', index);
        return;
    }
    
    state.currentSongIndex = index;
    const song = state.queue[index];
    
    console.log('Loading song index', index, ':', song.title);
    
    if (!audio) {
        console.error('Audio element not found');
        return;
    }
    
    if (!song || !song.src) {
        console.error('Invalid song or missing src:', song);
        return;
    }
    
    // Set audio source
    console.log('Setting audio path:', song.src);
    audio.src = song.src;
    
    // Show loading state
    if (currentArt) currentArt.classList.add('loading');
    
    // Reset on error
    audio.onerror = function() {
        console.error('Audio loading error:', song.src);
        if (currentArt) currentArt.classList.remove('loading');
        alert('Error loading audio file: ' + song.title);
    };
    
    audio.onloadstart = function() {
        if (currentArt) currentArt.classList.add('loading');
    };
    
    audio.oncanplay = function() {
        if (currentArt) currentArt.classList.remove('loading');
    };
    
    // Preload and try to load
    audio.preload = 'auto';
    audio.load();
    
    // Update UI
    if (currentTitle) currentTitle.textContent = song.title;
    if (currentArtist) currentArtist.textContent = song.artist;
    updateMarquee(currentTitle);
    updateMarquee(currentArtist);
    
    if (currentArt) {
        const coverPath = getCoverImagePath(song.cover);
        console.log('Setting cover:', coverPath);
        currentArt.src = coverPath;
        currentArt.loading = 'lazy';
        currentArt.onerror = function() {
            console.warn('Cover image failed:', coverPath);
            this.src = FALLBACK_IMAGE;
            this.onerror = null;
        };
    }
    
    if (durationEl) durationEl.textContent = song.duration;

    // Update track list highlight
    const rows = document.querySelectorAll('.track-row');
    rows.forEach(r => {
        r.classList.remove('active', 'now-playing', 'paused');
    });

    const activeRow = Array.from(rows).find(r => r.dataset.songId == song.id);
    if (activeRow) {
        activeRow.classList.add('active', 'now-playing');
        console.log('Highlighted track row');
    }

    // Set up media session
    if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: song.title,
            artist: song.artist,
            album: song.album,
            artwork: [{ src: getCoverImagePath(song.cover), sizes: '96x96', type: 'image/jpeg' }]
        });
    }

    addToRecentlyPlayed(song.id);
    const recentlyPlayedTracks = state.recentlyPlayed
        .map(id => songDatabase.find(s => s.id === id))
        .filter(Boolean);
    renderAlbumGrid(recentlyPlayedTracks, 'recentlyPlayedGrid');
    
    // Update now playing page if active
    if (state.currentPage === 'nowPlaying') {
        renderNowPlayingPage();
    }
    
    updatePlayerLikeButton();
    playSong();
}

function fadeVolume(targetVolume, duration = 300) {
    if (!audio) return;
    const startVolume = audio.volume;
    const startTime = Date.now();
    
    const fade = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        audio.volume = startVolume + (targetVolume - startVolume) * progress;
        
        if (progress < 1) requestAnimationFrame(fade);
        else audio.volume = targetVolume;
    };
    
    requestAnimationFrame(fade);
}

function playSong() {
    if (!audio) return;
    state.isPlaying = true;
    fadeVolume(state.volume, 300);

    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.error("Playback failed:", error);
            state.isPlaying = false;
            if (currentArt) currentArt.classList.remove('loading');
            if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
            const npPlayPauseBtn = getDOMElement('npPlayPauseBtn');
            if (npPlayPauseBtn) {
                npPlayPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
                npPlayPauseBtn.classList.remove('is-playing');
            }
            console.warn('Note: Playback may be blocked by browser autoplay policy');
        });
    }

    if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    const npPlayPauseBtn = getDOMElement('npPlayPauseBtn');
    if (npPlayPauseBtn) {
        npPlayPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        npPlayPauseBtn.classList.add('is-playing');
    }

    // Vinyl spin on Now Playing album art
    const npAlbumArt = getDOMElement('npAlbumArt');
    if (npAlbumArt) {
        npAlbumArt.classList.add('np-art-playing');
        npAlbumArt.classList.remove('np-art-paused');
    }

    // Update equalizer bars state
    document.querySelectorAll('.track-row.now-playing').forEach(r => r.classList.remove('paused'));
}

function pauseSong() {
    state.isPlaying = false;
    if (audio) {
        fadeVolume(0, 300);
        setTimeout(() => {
            if (audio && !state.isPlaying) audio.pause();
        }, 300);
        if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
        const npPlayPauseBtn = getDOMElement('npPlayPauseBtn');
        if (npPlayPauseBtn) {
            npPlayPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
            npPlayPauseBtn.classList.remove('is-playing');
        }

        // Pause vinyl spin
        const npAlbumArt = getDOMElement('npAlbumArt');
        if (npAlbumArt) {
            npAlbumArt.classList.add('np-art-paused');
        }

        // Pause equalizer bars
        document.querySelectorAll('.track-row.now-playing').forEach(r => r.classList.add('paused'));
    }
}

function togglePlay() {
    state.isPlaying ? pauseSong() : playSong();
}

function nextSong() {
    if (state.queue.length === 0) return;
    let newIndex;
    
    if (state.isShuffle) {
        do {
            newIndex = Math.floor(Math.random() * state.queue.length);
        } while (state.queue.length > 1 && newIndex === state.currentSongIndex);
    } else {
        newIndex = state.currentSongIndex + 1;
        if (newIndex >= state.queue.length) newIndex = 0;
    }
    loadSong(newIndex);
}

// Debounce nextSong to prevent rapid clicks
const debouncedNextSong = debounce(nextSong, 300);

function prevSong() {
    if (state.queue.length === 0) return;
    let newIndex = state.currentSongIndex - 1;
    if (newIndex < 0) newIndex = state.queue.length - 1;
    loadSong(newIndex);
}

// Debounce prevSong to prevent rapid clicks
const debouncedPrevSong = debounce(prevSong, 300);

function toggleShuffle() {
    state.isShuffle = !state.isShuffle;
    if (shuffleBtn) {
        shuffleBtn.classList.toggle('shuffle-on', state.isShuffle);
        shuffleBtn.classList.toggle('shuffle-off', !state.isShuffle);
    }
    const npShuffleBtn = getDOMElement('npShuffleBtn');
    if (npShuffleBtn) {
        npShuffleBtn.classList.toggle('active', state.isShuffle);
    }
}

function toggleRepeat() {
    state.isRepeat = (state.isRepeat + 1) % 3;
    updateRepeatButtonState();
}

function updateRepeatButtonState() {
    const repeatStates = [
        { label: 'Off', class: 'repeat-off' },
        { label: 'All Songs', class: 'repeat-all' },
        { label: 'Current Song', class: 'repeat-one' }
    ];
    const current = repeatStates[state.isRepeat];
    if (repeatBtn) {
        repeatBtn.classList.remove('repeat-off', 'repeat-all', 'repeat-one');
        repeatBtn.classList.toggle('active', state.isRepeat > 0);
        repeatBtn.classList.add(current.class);
        repeatBtn.setAttribute('title', `Repeat: ${current.label}`);
        repeatBtn.setAttribute('aria-label', `Repeat: ${current.label}`);
        if (state.isRepeat === 2) {
            repeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i><span class="repeat-indicator">1</span>';
        } else {
            repeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i>';
        }
    }
    const npRepeatBtn = getDOMElement('npRepeatBtn');
    if (npRepeatBtn) {
        npRepeatBtn.classList.remove('repeat-off', 'repeat-all', 'repeat-one');
        npRepeatBtn.classList.toggle('active', state.isRepeat > 0);
        npRepeatBtn.classList.add(current.class);
        npRepeatBtn.setAttribute('title', `Repeat: ${current.label}`);
        npRepeatBtn.setAttribute('aria-label', `Repeat: ${current.label}`);
        if (state.isRepeat === 2) {
            npRepeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i><span class="repeat-indicator">1</span>';
        } else {
            npRepeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i>';
        }
    }
}

function toggleFavorite(songId, buttonElement) {
    if (state.favorites.includes(songId)) {
        removeFromFavorites(songId);
        if (buttonElement) {
            buttonElement.classList.remove('liked');
            buttonElement.innerHTML = '<i class="fa-regular fa-heart"></i>';
        }
    } else {
        addToFavorites(songId);
        if (buttonElement) {
            buttonElement.classList.add('liked');
            buttonElement.innerHTML = '<i class="fa-solid fa-heart"></i>';
        }
    }
    renderTrackList(state.currentContext);
}

function shareSong(song) {
    const text = `Check out "${song.title}" by ${song.artist} on LoveFlow! 🎵`;
    if (navigator.share) {
        navigator.share({
            title: 'LoveFlow',
            text: text,
        });
    } else {
        alert(text);
    }
}

function updatePlayerLikeButton() {
    const playerLikeBtn = getDOMElement('playerLikeBtn');
    if (!playerLikeBtn) return;
    const currentSong = state.queue[state.currentSongIndex];
    if (!currentSong) return;
    const isFavorited = state.favorites.includes(currentSong.id);
    playerLikeBtn.classList.toggle('liked', isFavorited);
    const icon = playerLikeBtn.querySelector('i');
    if (icon) {
        icon.className = isFavorited ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    }
}

function updateVolume(e) {
    state.volume = parseFloat(e.target.value);
    if (audio) audio.volume = state.volume;
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '0:00';
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

// --- 9. UTILITY FUNCTIONS ---
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// --- 11. KEYBOARD SHORTCUTS ---
function handleKeyboardShortcuts(e) {
    // Don't trigger on input/textarea elements
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);
    
    if (e.code === 'Space' && !isInput) {
        e.preventDefault();
        togglePlay();
    } else if (e.code === 'ArrowRight') {
        nextSong();
    } else if (e.code === 'ArrowLeft') {
        prevSong();
    } else if (e.code === 'KeyH') {
        toggleShortcutsModal();
    }
}

function toggleShortcutsModal() {
    if (shortcutsModal) {
        shortcutsModal.classList.toggle('active');
        if (shortcutsModal.classList.contains('active')) {
            shortcutsModal.focus();
        }
    }
}

// --- 12. EVENT LISTENERS ---
function initEvents() {
    const heroPlayBtn = getDOMElement('heroPlayBtn');
    if (heroPlayBtn) heroPlayBtn.addEventListener('click', () => loadSong(0));
    
    if (playPauseBtn) playPauseBtn.addEventListener('click', togglePlay);
    if (nextBtn) nextBtn.addEventListener('click', debouncedNextSong);
    if (prevBtn) prevBtn.addEventListener('click', debouncedPrevSong);
    if (shuffleBtn) shuffleBtn.addEventListener('click', toggleShuffle);
    if (repeatBtn) repeatBtn.addEventListener('click', toggleRepeat);
    if (volumeSlider) volumeSlider.addEventListener('input', throttle(updateVolume, 50));
    
    // Now Playing Page Controls
    const npPlayPauseBtn = getDOMElement('npPlayPauseBtn');
    const npPrevBtn = getDOMElement('npPrevBtn');
    const npNextBtn = getDOMElement('npNextBtn');
    const npShuffleBtn = getDOMElement('npShuffleBtn');
    const npRepeatBtn = getDOMElement('npRepeatBtn');
    const npFavoriteBtn = getDOMElement('npFavoriteBtn');
    const npProgressBar = getDOMElement('npProgressBar');
    const npShareBtn = getDOMElement('npShareBtn');
    
    if (npPlayPauseBtn) npPlayPauseBtn.addEventListener('click', togglePlay);
    if (npPrevBtn) npPrevBtn.addEventListener('click', debouncedPrevSong);
    if (npNextBtn) npNextBtn.addEventListener('click', debouncedNextSong);
    if (npShuffleBtn) npShuffleBtn.addEventListener('click', toggleShuffle);
    if (npRepeatBtn) npRepeatBtn.addEventListener('click', toggleRepeat);
    if (npProgressBar) npProgressBar.addEventListener('input', () => {
        if (audio) audio.currentTime = (npProgressBar.value / 100) * audio.duration;
    });
    if (npFavoriteBtn) npFavoriteBtn.addEventListener('click', () => {
        const currentSong = state.queue[state.currentSongIndex];
        if (currentSong) {
            toggleFavorite(currentSong.id, npFavoriteBtn);
            renderNowPlayingPage();
        }
    });
    if (npShareBtn) npShareBtn.addEventListener('click', () => {
        const currentSong = state.queue[state.currentSongIndex];
        if (currentSong) shareSong(currentSong);
    });
    
    // Now Playing Back Button
    const npBackBtn = getDOMElement('npBackBtn');
    if (npBackBtn) npBackBtn.addEventListener('click', () => {
        showPage('home');
    });
    
    // Now Playing 3-Dot More Menu
    const npMoreBtn = getDOMElement('npMoreBtn');
    const npMoreMenu = getDOMElement('npMoreMenu');
    if (npMoreBtn && npMoreMenu) {
        npMoreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            npMoreMenu.classList.toggle('active');
        });
        
        // Close menu when clicking elsewhere
        document.addEventListener('click', () => {
            npMoreMenu.classList.remove('active');
        });
        
        // Menu items
        const npMenuShare = getDOMElement('npMenuShare');
        if (npMenuShare) npMenuShare.addEventListener('click', () => {
            const currentSong = state.queue[state.currentSongIndex];
            if (currentSong) shareSong(currentSong);
            npMoreMenu.classList.remove('active');
        });
        
        const npMenuAddQueue = getDOMElement('npMenuAddQueue');
        if (npMenuAddQueue) npMenuAddQueue.addEventListener('click', () => {
            showPage('queue');
            npMoreMenu.classList.remove('active');
        });

        const npMenuArtist = getDOMElement('npMenuArtist');
        if (npMenuArtist) npMenuArtist.addEventListener('click', () => {
            const currentSong = state.queue[state.currentSongIndex];
            if (currentSong) {
                if (searchInput) searchInput.value = currentSong.artist;
                showPage('search');
                renderSearchResults(currentSong.artist);
            }
            npMoreMenu.classList.remove('active');
        });

        const npMenuAlbum = getDOMElement('npMenuAlbum');
        if (npMenuAlbum) npMenuAlbum.addEventListener('click', () => {
            const currentSong = state.queue[state.currentSongIndex];
            if (currentSong) {
                if (searchInput) searchInput.value = currentSong.album;
                showPage('search');
                renderSearchResults(currentSong.album);
            }
            npMoreMenu.classList.remove('active');
        });
    }
    
    // Theme Toggle

    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
    

    
    // Mobile Backdrop Click to Close
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMobileMenu();
    });
    
    // Queue Toggle Button in Player Bar
    const queueToggle = getDOMElement('queueToggle');
    if (queueToggle) {
        queueToggle.addEventListener('click', () => showPage('queue'));
    }

    // Now Playing Toggle Button in Player Bar
    const nowPlayingToggle = getDOMElement('nowPlayingToggle');
    if (nowPlayingToggle) {
        nowPlayingToggle.addEventListener('click', () => showPage('nowPlaying'));
    }

    // --- MOBILE: Bottom Navigation ---
    const mobileBottomNav = getDOMElement('mobileBottomNav');
    if (mobileBottomNav) {
        mobileBottomNav.querySelectorAll('.bottom-nav-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = btn.dataset.page;
                showPage(page);
                // Update active state on bottom nav
                mobileBottomNav.querySelectorAll('.bottom-nav-item').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    // --- MOBILE: Tap player bar to open Now Playing page ---
    const playerBar = document.querySelector('.player-bar');
    if (playerBar) {
        playerBar.addEventListener('click', (e) => {
            // Only on mobile, and only if tap is on song info or album art (not controls)
            if (window.innerWidth > 768) return;
            const target = e.target;
            if (target.closest('.player-controls') || target.closest('.player-right') || target.closest('.player-like-btn') || target.closest('.progress-container')) return;
            showPage('nowPlaying');
        });
    }

    // --- MOBILE: Swipe to dismiss sidebar ---
    if (sidebar) {
        let touchStartX = 0;
        let touchCurrentX = 0;
        let isSwiping = false;

        sidebar.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            isSwiping = true;
        }, { passive: true });

        sidebar.addEventListener('touchmove', (e) => {
            if (!isSwiping) return;
            touchCurrentX = e.touches[0].clientX;
            const diff = touchCurrentX - touchStartX;
            if (diff < 0) {
                sidebar.style.transform = `translateX(${diff}px)`;
                sidebar.style.transition = 'none';
            }
        }, { passive: true });

        sidebar.addEventListener('touchend', () => {
            if (!isSwiping) return;
            isSwiping = false;
            const diff = touchCurrentX - touchStartX;
            sidebar.style.transition = '';
            sidebar.style.transform = '';
            if (diff < -80) {
                closeMobileMenu();
            }
        }, { passive: true });
    }

    // --- MOBILE: Swipe down on Now Playing to go back ---
    const nowPlayingView = document.querySelector('.now-playing-view');
    if (nowPlayingView) {
        let npTouchStartY = 0;
        let npTouchCurrentY = 0;

        nowPlayingView.addEventListener('touchstart', (e) => {
            if (nowPlayingView.scrollTop > 10) return;
            npTouchStartY = e.touches[0].clientY;
        }, { passive: true });

        nowPlayingView.addEventListener('touchmove', (e) => {
            npTouchCurrentY = e.touches[0].clientY;
        }, { passive: true });

        nowPlayingView.addEventListener('touchend', () => {
            const diff = npTouchCurrentY - npTouchStartY;
            if (diff > 100 && nowPlayingView.scrollTop <= 0) {
                showPage('home');
                // Update bottom nav
                if (mobileBottomNav) {
                    mobileBottomNav.querySelectorAll('.bottom-nav-item').forEach(b => {
                        b.classList.toggle('active', b.dataset.page === 'home');
                    });
                }
            }
            npTouchStartY = 0;
            npTouchCurrentY = 0;
        }, { passive: true });
    }
    
    // Player Bar Like Button
    const playerLikeBtn = getDOMElement('playerLikeBtn');
    if (playerLikeBtn) {
        playerLikeBtn.addEventListener('click', () => {
            const currentSong = state.queue[state.currentSongIndex];
            if (currentSong) {
                toggleFavorite(currentSong.id, playerLikeBtn);
                updatePlayerLikeButton();
            }
        });
    }
    
    // Shortcuts Modal
    if (closeShortcutsBtn) closeShortcutsBtn.addEventListener('click', toggleShortcutsModal);
    if (shortcutsModal) {
        shortcutsModal.addEventListener('click', (e) => {
            if (e.target === shortcutsModal) toggleShortcutsModal();
        });
    }
    

    
    // Search Input Handler
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            const query = e.target.value.trim();
            if (query.length > 0) {
                renderSearchResults(query);
            } else {
                const searchResults = getDOMElement('searchResults');
                if (searchResults) searchResults.innerHTML = '';
            }
        }, 300));
    }

    // Page Navigation
    document.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            showPage(page);
        });
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Audio Events
    if (audio) {
        audio.addEventListener('timeupdate', throttle((e) => {
            const { duration, currentTime } = e.target;
            if (duration && progressBar && currentTimeEl) {
                const progressPercent = (currentTime / duration) * 100;
                progressBar.value = progressPercent;
                progressBar.style.background = `linear-gradient(to right, var(--text-primary) ${progressPercent}%, rgba(255,255,255,0.1) ${progressPercent}%)`;
                currentTimeEl.textContent = formatTime(currentTime);
            }
            
            // Update Now Playing page progress bar
            const npProgressBar = getDOMElement('npProgressBar');
            const npCurrentTime = getDOMElement('npCurrentTime');
            const npDuration = getDOMElement('npDuration');
            if (duration && npProgressBar && npCurrentTime) {
                const progressPercent = (currentTime / duration) * 100;
                npProgressBar.value = progressPercent;
                // Apply visual progress styling to now playing progress bar
                npProgressBar.style.background = `linear-gradient(to right, var(--accent-primary) ${progressPercent}%, rgba(255,255,255,0.1) ${progressPercent}%)`;
                npCurrentTime.textContent = formatTime(currentTime);
                if (npDuration) npDuration.textContent = formatTime(duration);
            }
        }, 250));

        if (progressBar) {
            progressBar.addEventListener('input', () => {
                const duration = audio.duration;
                audio.currentTime = (progressBar.value / 100) * duration;
            });
        }
        
        // Note: npProgressBar input handler is already attached in initEvents() above
        
        audio.addEventListener('ended', () => {
        try {
            if (state.isRepeat === 2) {
                // Repeat one: replay current track
                audio.currentTime = 0;
                playSong();
            } else if (state.isRepeat === 1) {
                // Repeat all: go to next, loop to first if at end
                let nextIndex = state.currentSongIndex + 1;
                if (nextIndex >= state.queue.length) nextIndex = 0;
                loadSong(nextIndex);
            } else {
                // No repeat: go to next if not last, else pause
                if (state.currentSongIndex < state.queue.length - 1) {
                    nextSong();
                } else {
                    pauseSong();
                }
            }
        } catch (error) {
            console.error('Error in audio ended handler:', error);
        }
    });
        
        audio.volume = state.volume;
    }
    
    const handleViewportHeight = () => {
        if (window.innerWidth < 768) {
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        }
        initMobileMenu();
    };
    
    window.addEventListener('resize', debounce(handleViewportHeight, 250));
    window.addEventListener('resize', debounce(() => {
        updateMarquee(currentTitle);
        updateMarquee(currentArtist);
    }, 300));
    handleViewportHeight();
}

// --- 13. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Check critical elements
    if (!audio) {
        console.error('Critical DOM element missing: audioPlayer');
        return;
    }
    if (!trackListContainer) {
        console.error('Critical DOM element missing: trackList');
        return;
    }
    
    try {
        console.log('Initializing LoveFlow with', state.queue.length, 'songs');
        
        initTheme();
        initMobileMenu();
        
        // Render main track list
        renderTrackList(state.queue);
        console.log('Track list rendered');
        
        // Safely render grids
        const recentlyPlayedTracks = state.recentlyPlayed
            .map(id => songDatabase.find(s => s.id === id))
            .filter(Boolean);
        if (recentlyPlayedTracks.length > 0) {
            renderAlbumGrid(recentlyPlayedTracks, 'recentlyPlayedGrid');
        }
        
        renderAlbumGrid(songDatabase.slice(6, 12), 'recommendedGrid');
        
        // Initialize with first song
        if (state.queue.length > 0) {
            const first = state.queue[0];
            console.log('Loading first song:', first.title);
            
            if (currentTitle) currentTitle.textContent = first.title;
            if (currentArtist) currentArtist.textContent = first.artist;
            updateMarquee(currentTitle);
            updateMarquee(currentArtist);
            if (currentArt) {
                const coverPath = getCoverImagePath(first.cover);
                console.log('Setting cover image:', coverPath);
                currentArt.src = coverPath;
                currentArt.loading = 'lazy';
                currentArt.onerror = function() {
                    console.warn('Cover image failed to load:', coverPath);
                    this.src = FALLBACK_IMAGE;
                    this.onerror = null;
                };
            }
            if (durationEl) durationEl.textContent = first.duration;
            
            // Set audio source
            console.log('Setting audio source:', first.src);
            audio.src = first.src;
        }
        
        // Initialize repeat button state on load
        updateRepeatButtonState();

        initEvents();

        // --- Scroll-triggered reveal for content sections ---
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        // Make revealObserver available globally for page navigation
        window.revealObserver = revealObserver;

        document.querySelectorAll('.content-section').forEach(section => {
            revealObserver.observe(section);
        });

        // --- Stagger index for initial album cards ---
        document.querySelectorAll('.album-card').forEach((card, i) => {
            card.style.setProperty('--card-index', i);
        });

        // --- Hero parallax on mouse move (desktop only) ---
        const hero = document.querySelector('.hero');
        if (hero && window.matchMedia('(hover: hover)').matches) {
            hero.addEventListener('mousemove', (e) => {
                const rect = hero.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                const heroContent = hero.querySelector('.hero-content');
                if (heroContent) {
                    heroContent.style.transform = `translate(${x * 8}px, ${y * 5}px)`;
                }
            });
            hero.addEventListener('mouseleave', () => {
                const heroContent = hero.querySelector('.hero-content');
                if (heroContent) {
                    heroContent.style.transform = 'translate(0, 0)';
                    heroContent.style.transition = 'transform 0.5s var(--ease-out)';
                    setTimeout(() => heroContent.style.transition = '', 500);
                }
            });
        }

        console.log('Initialization complete');
        
    } catch (error) {
        console.error('Initialization error:', error);
    }
});