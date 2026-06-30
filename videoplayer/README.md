# Professional Music Player

A professional music player web application built with HTML, CSS, and JavaScript.

## 🎵 Music Player Application

### Features
- **Audio Controls**: Play, pause, next, previous, shuffle, repeat
- **Progress Control**: Clickable progress bar with real-time updates
- **Volume Control**: Volume slider and mute functionality
- **Playlist Management**: Add, view, and manage music tracks
- **File Upload**: Support for multiple audio file formats
- **Album Art Display**: Rotating album art animation during playback
- **Autoplay**: Automatic track progression with repeat modes
- **Keyboard Shortcuts**: Complete keyboard navigation
- **Responsive Design**: Mobile-friendly interface

### Music Player Keyboard Shortcuts
- **Spacebar**: Play/Pause toggle
- **Arrow Left**: Previous track
- **Arrow Right**: Next track
- **Arrow Up**: Increase volume
- **Arrow Down**: Decrease volume
- **M**: Toggle mute
- **S**: Toggle shuffle
- **R**: Cycle repeat modes (off → all → one)
- **L**: Toggle playlist view

### Music Player Usage
1. Open `music-player.html` in your web browser
2. Click "Add Music" to upload audio files from your computer
3. Use the control buttons or keyboard shortcuts to navigate
4. Click the playlist button to view and manage your tracks
5. Enjoy your music with full control over playback

### Repeat Modes
- **No Repeat**: Stops after the last track
- **Repeat All**: Loops through the entire playlist
- **Repeat One**: Repeats the current track indefinitely

## 📁 File Structure
```
videoplayer/
├── music-player.html       # Music Player HTML
├── music-player.css        # Music Player CSS
├── music-player.js         # Music Player JavaScript
└── README.md              # This documentation
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No additional installations required

### Installation
1. Download or clone all files to your local directory
2. Open `music-player.html` in your web browser

### Browser Compatibility
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+

## 🎨 Design Features

### Music Player
- **Album Art Animation**: Spinning vinyl effect during playback
- **Progress Visualization**: Real-time progress bar with handle
- **Volume Visualization**: Dynamic volume icon changes
- **Playlist Animations**: Smooth slide-in playlist panel
- **Loading States**: Visual feedback during audio loading

## 🔧 Customization

### Adding Custom Styles
The application uses CSS custom properties for easy theming:

```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --accent-color: #00b894;
  --text-color: white;
  --glass-bg: rgba(255, 255, 255, 0.1);
}
```

### Music Player Extensions
Add new features to the MusicPlayer class in `music-player.js`:

```javascript
// Add new feature to MusicPlayer class
newFeature() {
    // Your custom functionality
}
```

## 📱 Mobile Support
The music player is fully responsive and touch-friendly:
- Touch-optimized button sizes
- Swipe gestures support
- Responsive layouts for small screens
- Mobile keyboard support

## 🐛 Troubleshooting

### Music Player Issues
- **Audio not playing**: Check file format compatibility and browser permissions
- **Files not uploading**: Ensure audio files are in supported formats (MP3, WAV, OGG)
- **Progress bar not working**: Check if audio metadata is properly loaded

### Supported Audio Formats
- MP3 (recommended)
- WAV
- OGG
- AAC
- FLAC (browser dependent)

## 🔒 Security Notes
- All file processing is done locally in the browser
- No data is sent to external servers
- Audio files are processed using browser APIs only

## 📄 License
This project is open source and available under the MIT License.

## 🤝 Contributing
Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## 📞 Support
For support or questions, please create an issue in the repository or contact the development team.

---

**Enjoy your professional music player experience!** 🎵