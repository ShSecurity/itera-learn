(() => {
  const player = document.querySelector('#module-video');
  if (!player) return;

  const section = player.closest('section');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.hidden = true;
  player.after(status);

  function showStatus(message) {
    status.textContent = message;
    status.hidden = message === '';
  }

  const mediaError = () => {
    showStatus('No se pudo cargar el video. Puedes usar el enlace de descarga.');
  };

  player.addEventListener('waiting', () => {
    if (!player.paused && !player.seeking) showStatus('Cargando video…');
  });
  player.addEventListener('playing', () => showStatus(''));
  player.addEventListener('pause', () => {
    if (!player.error) showStatus('');
  });
  player.addEventListener('error', mediaError);
  player.querySelector('source')?.addEventListener('error', mediaError);
  window.addEventListener('hashchange', () => {
    if (section.hidden) player.pause();
  });
  window.addEventListener('pagehide', () => player.pause());
})();
