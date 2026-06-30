class MusicPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.playlist = [];
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.isShuffling = false;
        this.repeatMode = 0; // 0: no repeat, 1: repeat all, 2: repeat one
        this.volume = 0.7;
        
        this.initializeElements();
        this.attachEventListeners();
        this.setupAudioEvents();
        this.setupKeyboardShortcuts();
        
        // Set initial volume
        this.audio.volume = this.volume;
        document.getElementById('volumeSlider').value = this.volume * 100;
    }

    initializeElements() {
        // Control elements
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        
        // Display elements
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.albumName = document.getElementById('albumName');
        this.albumCover = document.getElementById('albumCover');
        this.currentTime = document.getElementById('currentTime');
        this.totalTime = document.getElementById('totalTime');
        
        // Progress elements
        this.progressBar = document.querySelector('.progress-bar');
        this.progressFill = document.getElementById('progressFill');
        this.progressHandle = document.getElementById('progressHandle');
        
        // Volume elements
        this.volumeSlider = document.getElementById('volumeSlider');
        this.muteBtn = document.getElementById('muteBtn');
        
        // Playlist elements
        this.playlistBtn = document.getElementById('playlistBtn');
        this.playlistContainer = document.getElementById('playlistContainer');
        this.playlistElement = document.getElementById('playlist');
        this.closePlaylistBtn = document.getElementById('closePlaylist');
        
        // Upload element
        this.audioUpload = document.getElementById('audioUpload');
        
        // Album art container
        this.albumArt = document.querySelector('.album-art');
    }

    attachEventListeners() {
        // Control buttons
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.previousTrack());
        this.nextBtn.addEventListener('click', () => this.nextTrack());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        
        // Progress bar
        this.progressBar.addEventListener('click', (e) => this.seekAudio(e));
        this.progressBar.addEventListener('mousedown', () => this.startSeek());
        document.addEventListener('mouseup', () => this.stopSeek());
        document.addEventListener('mousemove', (e) => this.updateSeek(e));
        
        // Volume controls
        this.volumeSlider.addEventListener('input', (e) => this.updateVolume(e.target.value));
        this.muteBtn.addEventListener('click', () => this.toggleMute());
        
        // Playlist
        this.playlistBtn.addEventListener('click', () => this.togglePlaylist());
        this.closePlaylistBtn.addEventListener('click', () => this.togglePlaylist());
        
        // File upload
        this.audioUpload.addEventListener('change', (e) => this.handleFileUpload(e));
    }

    setupAudioEvents() {
        this.audio.addEventListener('loadedmetadata', () => this.updateTrackInfo());
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleTrackEnd());
        this.audio.addEventListener('loadstart', () => this.showLoading());
        this.audio.addEventListener('canplay', () => this.hideLoading());
        this.audio.addEventListener('error', () => this.handleError());
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return; // Don't interfere with input fields
            
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlayPause();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousTrack();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextTrack();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.increaseVolume();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.decreaseVolume();
                    break;
                case 'KeyM':
                    this.toggleMute();
                    break;
                case 'KeyS':
                    this.toggleShuffle();
                    break;
                case 'KeyR':
                    this.toggleRepeat();
                    break;
                case 'KeyL':
                    this.togglePlaylist();
                    break;
            }
        });
    }

    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        
        files.forEach((file, index) => {
            if (file.type.startsWith('audio/')) {
                const url = URL.createObjectURL(file);
                const track = {
                    title: this.extractFileName(file.name),
                    artist: 'Unknown Artist',
                    album: 'Unknown Album',
                    src: url,
                    duration: '0:00',
                    cover: 'https://via.placeholder.com/300x300/667eea/ffffff?text=♪'
                };
                
                this.playlist.push(track);
                
                // Load first track if playlist was empty
                if (this.playlist.length === 1) {
                    this.loadTrack(0);
                }
            }
        });
        
        this.updatePlaylistDisplay();
        event.target.value = ''; // Reset file input
    }

    extractFileName(filename) {
        return filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
    }

    loadTrack(index) {
        if (index >= 0 && index < this.playlist.length) {
            this.currentTrackIndex = index;
            const track = this.playlist[index];
            
            this.audio.src = track.src;
            this.songTitle.textContent = track.title;
            this.artistName.textContent = track.artist;
            this.albumName.textContent = track.album;
            this.albumCover.src = track.cover;
            
            this.updatePlaylistDisplay();
        }
    }

    togglePlayPause() {
        if (this.playlist.length === 0) {
            this.showError('No tracks in playlist');
            return;
        }

        if (this.isPlaying) {
            this.pauseAudio();
        } else {
            this.playAudio();
        }
    }

    playAudio() {
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.playPauseBtn.querySelector('i').className = 'fas fa-pause';
            this.albumArt.classList.add('spinning');
        }).catch(error => {
            console.error('Error playing audio:', error);
            this.showError('Failed to play audio');
        });
    }

    pauseAudio() {
        this.audio.pause();
        this.isPlaying = false;
        this.playPauseBtn.querySelector('i').className = 'fas fa-play';
        this.albumArt.classList.remove('spinning');
    }

    previousTrack() {
        if (this.playlist.length === 0) return;
        
        let newIndex = this.currentTrackIndex - 1;
        if (newIndex < 0) {
            newIndex = this.playlist.length - 1;
        }
        
        this.loadTrack(newIndex);
        if (this.isPlaying) {
            this.playAudio();
        }
    }

    nextTrack() {
        if (this.playlist.length === 0) return;
        
        let newIndex;
        if (this.isShuffling) {
            do {
                newIndex = Math.floor(Math.random() * this.playlist.length);
            } while (newIndex === this.currentTrackIndex && this.playlist.length > 1);
        } else {
            newIndex = (this.currentTrackIndex + 1) % this.playlist.length;
        }
        
        this.loadTrack(newIndex);
        if (this.isPlaying) {
            this.playAudio();
        }
    }

    handleTrackEnd() {
        if (this.repeatMode === 2) { // Repeat one
            this.audio.currentTime = 0;
            this.playAudio();
        } else if (this.repeatMode === 1 || this.currentTrackIndex < this.playlist.length - 1) { // Repeat all or more tracks
            this.nextTrack();
        } else {
            this.pauseAudio();
        }
    }

    toggleShuffle() {
        this.isShuffling = !this.isShuffling;
        this.shuffleBtn.classList.toggle('active', this.isShuffling);
    }

    toggleRepeat() {
        this.repeatMode = (this.repeatMode + 1) % 3;
        
        this.repeatBtn.classList.remove('active');
        const icon = this.repeatBtn.querySelector('i');
        
        switch(this.repeatMode) {
            case 0: // No repeat
                icon.className = 'fas fa-redo';
                break;
            case 1: // Repeat all
                icon.className = 'fas fa-redo';
                this.repeatBtn.classList.add('active');
                break;
            case 2: // Repeat one
                icon.className = 'fas fa-redo-alt';
                this.repeatBtn.classList.add('active');
                break;
        }
    }

    seekAudio(event) {
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        const seekTime = percent * this.audio.duration;
        
        if (!isNaN(seekTime)) {
            this.audio.currentTime = seekTime;
        }
    }

    startSeek() {
        this.isSeeking = true;
    }

    stopSeek() {
        this.isSeeking = false;
    }

    updateSeek(event) {
        if (this.isSeeking) {
            this.seekAudio(event);
        }
    }

    updateProgress() {
        if (this.audio.duration && !this.isSeeking) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressFill.style.width = `${percent}%`;
            this.progressHandle.style.left = `${percent}%`;
            
            this.currentTime.textContent = this.formatTime(this.audio.currentTime);
        }
    }

    updateTrackInfo() {
        if (this.audio.duration) {
            this.totalTime.textContent = this.formatTime(this.audio.duration);
            
            // Update duration in playlist
            if (this.playlist[this.currentTrackIndex]) {
                this.playlist[this.currentTrackIndex].duration = this.formatTime(this.audio.duration);
                this.updatePlaylistDisplay();
            }
        }
    }

    updateVolume(value) {
        this.volume = value / 100;
        this.audio.volume = this.volume;
        
        const icon = this.muteBtn.querySelector('i');
        if (this.volume === 0) {
            icon.className = 'fas fa-volume-mute';
        } else if (this.volume < 0.5) {
            icon.className = 'fas fa-volume-down';
        } else {
            icon.className = 'fas fa-volume-up';
        }
    }

    toggleMute() {
        if (this.audio.volume > 0) {
            this.previousVolume = this.audio.volume;
            this.audio.volume = 0;
            this.volumeSlider.value = 0;
            this.muteBtn.querySelector('i').className = 'fas fa-volume-mute';
        } else {
            this.audio.volume = this.previousVolume || 0.7;
            this.volumeSlider.value = this.audio.volume * 100;
            this.muteBtn.querySelector('i').className = this.audio.volume < 0.5 ? 'fas fa-volume-down' : 'fas fa-volume-up';
        }
    }

    increaseVolume() {
        const newVolume = Math.min(1, this.audio.volume + 0.1);
        this.updateVolume(newVolume * 100);
        this.volumeSlider.value = newVolume * 100;
    }

    decreaseVolume() {
        const newVolume = Math.max(0, this.audio.volume - 0.1);
        this.updateVolume(newVolume * 100);
        this.volumeSlider.value = newVolume * 100;
    }

    togglePlaylist() {
        this.playlistContainer.classList.toggle('show');
    }

    updatePlaylistDisplay() {
        this.playlistElement.innerHTML = '';
        
        this.playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = `playlist-item ${index === this.currentTrackIndex ? 'active' : ''}`;
            item.innerHTML = `
                <h4>${track.title}</h4>
                <p>${track.artist}</p>
                <span class="duration">${track.duration}</span>
            `;
            
            item.addEventListener('click', () => {
                this.loadTrack(index);
                if (this.isPlaying || index !== this.currentTrackIndex) {
                    this.playAudio();
                }
            });
            
            this.playlistElement.appendChild(item);
        });
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    showLoading() {
        document.querySelector('.music-player').classList.add('loading');
    }

    hideLoading() {
        document.querySelector('.music-player').classList.remove('loading');
    }

    showError(message) {
        this.songTitle.textContent = message;
        this.songTitle.classList.add('error');
        setTimeout(() => {
            this.songTitle.classList.remove('error');
            if (this.playlist[this.currentTrackIndex]) {
                this.songTitle.textContent = this.playlist[this.currentTrackIndex].title;
            }
        }, 2000);
    }

    handleError() {
        this.showError('Error loading audio');
        this.pauseAudio();
    }
}

// Initialize the music player when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const player = new MusicPlayer();
    
    // Add some sample tracks for demonstration (you can remove this)
    const sampleTracks = [
        {
            title: "Sample Track 1",
            artist: "Demo Artist",
            album: "Demo Album",
            src: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // Sample audio
            duration: "0:00",
            cover: "https://via.placeholder.com/300x300/667eea/ffffff?text=♪"
        }
    ];
    
    // Uncomment the lines below to add sample tracks
    // player.playlist = sampleTracks;
    // player.loadTrack(0);
    // player.updatePlaylistDisplay();
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MusicPlayer;
}