(() => {
  const player = document.querySelector('#module-video');
  if (!player) return;

  const source = player.querySelector('source');
  if (location.hostname === 'shsecurity.github.io' && source) {
    const name = new URL(source.src).pathname.split('/').pop();
    if (['Modulo_01.mp4', 'Modulo_07.mp4'].includes(name)) {
      // Serve these two files from the repository when the Pages CDN stalls.
      const url = 'https://raw.githubusercontent.com/ShSecurity/itera-learn/main/videos/' + name;
      player.src = url;
      for (const link of player.closest('section').querySelectorAll('a[href$=".mp4"]')) {
        link.href = url;
      }
    }
  }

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
  source?.addEventListener('error', mediaError);
  window.addEventListener('hashchange', () => {
    if (section.hidden) player.pause();
  });
  window.addEventListener('pagehide', () => player.pause());
})();
