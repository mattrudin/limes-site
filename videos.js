// Load each clip once and keep its position while it is out of view.
const visible = new Set();

function updatePlayback(video) {
  if (trailer.open || document.hidden || !visible.has(video)) {
    video.pause();
    return;
  }

  if (video.dataset.src) {
    video.src = video.dataset.src;
    delete video.dataset.src;
  }
  video.play().catch(error => {
    if (error.name === 'NotAllowedError') {
      video.controls = true;
      video.removeAttribute('aria-hidden');
    }
  });
}

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visible.add(target);
    else visible.delete(target);
    updatePlayback(target);
  }
});

document.querySelectorAll('.phone video').forEach(video => observer.observe(video));
document.addEventListener('visibilitychange', () => visible.forEach(updatePlayback));

const trailer = document.getElementById('trailer');
const link = document.querySelector('[aria-controls="trailer"]');
const player = trailer.querySelector('video');
const end = trailer.querySelector('.trailer-end');

function playTrailer() {
  end.hidden = true;
  player.inert = false;
  player.currentTime = 0;
  player.play().catch(() => {
    // Native controls remain available if the browser blocks playback.
  });
}

link.addEventListener('click', event => {
  if (!trailer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  trailer.showModal();
  visible.forEach(updatePlayback);
  player.poster = player.dataset.poster;
  player.src = link.href;
  playTrailer();
});

player.addEventListener('ended', async () => {
  // The demo link is outside the video, so leave video-only fullscreen first.
  if (document.fullscreenElement === player) {
    try {
      await document.exitFullscreen();
    } catch {
      // Keep the end screen available if the user exits fullscreen manually.
    }
  } else if (player.webkitDisplayingFullscreen) {
    player.webkitExitFullscreen?.();
  }
  if (!trailer.open || !player.ended) return;
  player.inert = true;
  end.hidden = false;
  end.querySelector('a').focus();
});

end.querySelector('.replay').addEventListener('click', () => {
  playTrailer();
  player.focus();
});

trailer.querySelector('.close').addEventListener('click', () => trailer.close());
trailer.addEventListener('click', event => {
  if (event.target === trailer) trailer.close();
});
trailer.addEventListener('close', () => {
  player.removeAttribute('src');
  player.load();
  visible.forEach(updatePlayback);
});
