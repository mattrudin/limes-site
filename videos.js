// Load each clip once and keep its position while it is out of view.
const visible = new Set();

function updatePlayback(video) {
  if (document.hidden || !visible.has(video)) {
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
