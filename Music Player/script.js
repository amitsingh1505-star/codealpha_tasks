/* =========================================================
   Wavelength — Music Player
   All track audio below is royalty-free demo audio
   (SoundHelix sample tracks) used as placeholder content.
   ========================================================= */

const tracks = [
  {
    title: "Amber Skyline",
    artist: "The Night Owls",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    gradient: "linear-gradient(135deg,#e8a33d,#c97a2b)"
  },
  {
    title: "Slow Static",
    artist: "Reverb Society",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    gradient: "linear-gradient(135deg,#ff5d73,#c73a52)"
  },
  {
    title: "Glass Corridors",
    artist: "Maren Vale",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    gradient: "linear-gradient(135deg,#7a7ae8,#4a4ac9)"
  },
  {
    title: "Midnight Transit",
    artist: "Low Frequency",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    gradient: "linear-gradient(135deg,#3ddbc0,#1f9a86)"
  },
  {
    title: "Paper Moons",
    artist: "The Night Owls",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    gradient: "linear-gradient(135deg,#e8d23d,#c9a52b)"
  },
  {
    title: "Analog Sun",
    artist: "Reverb Society",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    gradient: "linear-gradient(135deg,#e87a3d,#c9522b)"
  }
];

/* ---------------------------------------------------------
   State
   --------------------------------------------------------- */
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = "off";   // off -> all -> one -> off
let isMuted = false;
let lastVolume = 70;
let isSeeking = false;

/* ---------------------------------------------------------
   Elements
   --------------------------------------------------------- */
const audio          = document.getElementById("audio");
const vinyl           = document.getElementById("vinyl");
const tonearm         = document.getElementById("tonearm");
const vinylLabel      = document.getElementById("vinylLabel");
const labelInitials   = document.getElementById("labelInitials");

const songTitle       = document.getElementById("songTitle");
const songArtist      = document.getElementById("songArtist");

const currentTimeEl   = document.getElementById("currentTime");
const durationTimeEl  = document.getElementById("durationTime");
const progressTrack   = document.getElementById("progressTrack");
const progressFill    = document.getElementById("progressFill");
const progressHandle  = document.getElementById("progressHandle");

const playBtn         = document.getElementById("playBtn");
const playIcon        = document.getElementById("playIcon");
const pauseIcon       = document.getElementById("pauseIcon");
const prevBtn         = document.getElementById("prevBtn");
const nextBtn         = document.getElementById("nextBtn");
const shuffleBtn      = document.getElementById("shuffleBtn");
const repeatBtn       = document.getElementById("repeatBtn");

const muteBtn         = document.getElementById("muteBtn");
const volLoud          = document.getElementById("volLoud");
const volMute          = document.getElementById("volMute");
const volumeSlider     = document.getElementById("volumeSlider");

const autoplayCheck    = document.getElementById("autoplayCheck");
const playlistEl        = document.getElementById("playlist");
const playlistCount     = document.getElementById("playlistCount");
const eqIcon            = document.getElementById("eqIcon");

/* ---------------------------------------------------------
   Helpers
   --------------------------------------------------------- */
function formatTime(seconds){
  if (!isFinite(seconds) || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function initials(str){
  return str.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
}

/* ---------------------------------------------------------
   Build playlist UI
   --------------------------------------------------------- */
function buildPlaylist(){
  playlistEl.innerHTML = "";
  tracks.forEach((track, i) => {
    const li = document.createElement("li");
    li.className = "track-item";
    li.dataset.index = i;
    li.innerHTML = `
      <span class="track-num">${String(i+1).padStart(2,"0")}</span>
      <span class="track-swatch" style="background:${track.gradient}"></span>
      <span class="track-info">
        <span class="t-title">${track.title}</span>
        <span class="t-artist">${track.artist}</span>
      </span>
      <span class="track-dur" data-dur-for="${i}">--:--</span>
    `;
    li.addEventListener("click", () => loadTrack(i, true));
    playlistEl.appendChild(li);
  });
  playlistCount.textContent = `${tracks.length} tracks`;
  preloadDurations();
}

/* Preload durations for the playlist time labels */
function preloadDurations(){
  tracks.forEach((track, i) => {
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = track.src;
    probe.addEventListener("loadedmetadata", () => {
      const el = playlistEl.querySelector(`[data-dur-for="${i}"]`);
      if (el) el.textContent = formatTime(probe.duration);
    });
  });
}

function highlightActiveTrack(){
  [...playlistEl.children].forEach((li, i) => {
    li.classList.toggle("active", i === currentIndex);
  });
}

/* ---------------------------------------------------------
   Load / play / pause
   --------------------------------------------------------- */
function loadTrack(index, autoPlay){
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];

  audio.src = track.src;
  songTitle.textContent = track.title;
  songArtist.textContent = track.artist;
  vinylLabel.style.background = track.gradient;
  labelInitials.textContent = initials(track.title);

  progressFill.style.width = "0%";
  progressHandle.style.left = "0%";
  currentTimeEl.textContent = "0:00";

  highlightActiveTrack();

  if (autoPlay) playAudio();
  else pauseAudio();
}

function playAudio(){
  audio.play().catch(() => {});
  isPlaying = true;
  playIcon.style.display = "none";
  pauseIcon.style.display = "block";
  vinyl.classList.add("spinning");
  tonearm.classList.add("dropped");
  eqIcon.classList.add("playing");
}

function pauseAudio(){
  audio.pause();
  isPlaying = false;
  playIcon.style.display = "block";
  pauseIcon.style.display = "none";
  vinyl.classList.remove("spinning");
  tonearm.classList.remove("dropped");
  eqIcon.classList.remove("playing");
}

function togglePlay(){
  isPlaying ? pauseAudio() : playAudio();
}

/* ---------------------------------------------------------
   Next / previous (shuffle & repeat aware)
   --------------------------------------------------------- */
function nextTrack(userTriggered){
  if (repeatMode === "one" && !userTriggered){
    loadTrack(currentIndex, true);
    return;
  }
  let next;
  if (isShuffle){
    do { next = Math.floor(Math.random() * tracks.length); }
    while (next === currentIndex && tracks.length > 1);
  } else {
    next = currentIndex + 1;
    if (next >= tracks.length){
      if (repeatMode === "all" || userTriggered){ next = 0; }
      else { pauseAudio(); return; }
    }
  }
  loadTrack(next, true);
}

function prevTrack(){
  // restart current track if more than 3s in, otherwise go back
  if (audio.currentTime > 3){
    audio.currentTime = 0;
    return;
  }
  let prev = isShuffle
    ? Math.floor(Math.random() * tracks.length)
    : (currentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(prev, true);
}

/* ---------------------------------------------------------
   Progress bar
   --------------------------------------------------------- */
audio.addEventListener("timeupdate", () => {
  if (isSeeking) return;
  const pct = (audio.currentTime / audio.duration) * 100 || 0;
  progressFill.style.width = pct + "%";
  progressHandle.style.left = pct + "%";
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  durationTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("ended", () => {
  if (autoplayCheck.checked){
    nextTrack(false);
  } else if (repeatMode === "one"){
    loadTrack(currentIndex, true);
  } else {
    pauseAudio();
  }
});

function seekTo(clientX){
  const rect = progressTrack.getBoundingClientRect();
  let pct = (clientX - rect.left) / rect.width;
  pct = Math.min(1, Math.max(0, pct));
  progressFill.style.width = pct * 100 + "%";
  progressHandle.style.left = pct * 100 + "%";
  if (audio.duration){
    audio.currentTime = pct * audio.duration;
  }
}

progressTrack.addEventListener("mousedown", (e) => {
  isSeeking = true;
  seekTo(e.clientX);
});
window.addEventListener("mousemove", (e) => {
  if (isSeeking) seekTo(e.clientX);
});
window.addEventListener("mouseup", () => { isSeeking = false; });

progressTrack.addEventListener("touchstart", (e) => {
  isSeeking = true;
  seekTo(e.touches[0].clientX);
});
progressTrack.addEventListener("touchmove", (e) => {
  if (isSeeking) seekTo(e.touches[0].clientX);
});
progressTrack.addEventListener("touchend", () => { isSeeking = false; });

/* ---------------------------------------------------------
   Volume
   --------------------------------------------------------- */
function setVolume(value){
  audio.volume = value / 100;
  volumeSlider.value = value;
  volumeSlider.style.background =
    `linear-gradient(90deg, var(--amber) ${value}%, var(--line) ${value}%)`;
  isMuted = value == 0;
  volLoud.style.display = isMuted ? "none" : "block";
  volMute.style.display = isMuted ? "block" : "none";
}

volumeSlider.addEventListener("input", (e) => {
  lastVolume = e.target.value;
  setVolume(e.target.value);
});

muteBtn.addEventListener("click", () => {
  if (isMuted){
    setVolume(lastVolume || 70);
  } else {
    lastVolume = volumeSlider.value;
    setVolume(0);
  }
});

/* ---------------------------------------------------------
   Shuffle / repeat buttons
   --------------------------------------------------------- */
shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
});

repeatBtn.addEventListener("click", () => {
  const modes = ["off", "all", "one"];
  repeatMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
  repeatBtn.classList.toggle("active", repeatMode !== "off");
  repeatBtn.title = repeatMode === "one" ? "Repeat one" : repeatMode === "all" ? "Repeat all" : "Repeat";
  repeatBtn.style.opacity = repeatMode === "one" ? "1" : "";
});

/* ---------------------------------------------------------
   Transport buttons
   --------------------------------------------------------- */
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", () => nextTrack(true));
prevBtn.addEventListener("click", prevTrack);

/* Keyboard shortcuts: space = play/pause, arrows = seek/track */
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.code === "Space"){ e.preventDefault(); togglePlay(); }
  if (e.code === "ArrowRight"){ nextTrack(true); }
  if (e.code === "ArrowLeft"){ prevTrack(); }
});

/* ---------------------------------------------------------
   Init
   --------------------------------------------------------- */
buildPlaylist();
setVolume(70);
loadTrack(0, false);