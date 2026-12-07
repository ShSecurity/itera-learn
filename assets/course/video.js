(() => {
  const player = document.querySelector('#module-video');
  const source = player?.querySelector('source');
  if (!source) return;

  const script = document.currentScript;
  const section = player.closest('section');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  player.after(status);

  function showStatus(message) {
    status.textContent = message;
    status.hidden = message === '';
  }

  showStatus('');
  player.addEventListener('waiting', () => {
    if (!player.paused) showStatus('Cargando video…');
  });
  player.addEventListener('playing', () => showStatus(''));
  player.addEventListener('pause', () => {
    if (!player.error) showStatus('');
  });

  function mediaError() {
    showStatus('No se pudo cargar el video. Puedes abrir el archivo MP4 desde el enlace.');
  }

  player.addEventListener('error', mediaError);
  source.addEventListener('error', mediaError);

  let hls;
  let stopped = false;
  function stop() {
    player.pause();
    if (hls && !stopped) {
      hls.stopLoad();
      stopped = true;
    }
  }

  window.addEventListener('hashchange', () => {
    if (section.hidden) stop();
  });
  window.addEventListener('pagehide', stop);
  player.addEventListener('play', () => {
    if (hls && stopped) {
      stopped = false;
      hls.startLoad(player.currentTime);
    }
  });

  if (!script?.hasAttribute('data-streaming')) return;

  const original = new URL(source.src);
  const playlist = new URL(original.href.replace(/\.mp4$/, '/index.m3u8'));
  const file = original.pathname.split('/').pop();
  const fallback = location.hostname === 'shsecurity.github.io'
    ? 'https://raw.githubusercontent.com/ShSecurity/itera-learn/main/videos/' + file
    : original.href;

  for (const link of section.querySelectorAll('a[href$=".mp4"]')) {
    link.href = fallback;
    if (fallback !== original.href) {
      link.removeAttribute('download');
      link.textContent = 'Abrir archivo MP4';
    }
  }

  const start = document.createElement('button');
  start.type = 'button';
  start.className = 'qbtn';
  start.textContent = 'Reproducir video';
  player.before(start);
  player.hidden = true;

  function playIfVisible() {
    if (!section.hidden) {
      player.play().catch(() => {
        if (!player.error) showStatus('');
      });
    }
  }

  function useMp4() {
    const position = player.currentTime;
    hls?.destroy();
    hls = undefined;
    player.src = fallback;
    if (position > 0) {
      player.addEventListener('loadedmetadata', () => {
        player.currentTime = Math.min(position, player.duration);
      }, {once: true});
    }
    playIfVisible();
  }

  start.addEventListener('click', () => {
    start.remove();
    player.hidden = false;
    player.focus();
    showStatus('Cargando video…');

    if (player.canPlayType('application/vnd.apple.mpegurl')) {
      player.addEventListener('error', useMp4, {once: true});
      player.src = playlist.href;
      playIfVisible();
      return;
    }

    const library = document.createElement('script');
    library.src = new URL('../vendor/hls.light.min.js', script.src).href;
    library.addEventListener('error', useMp4, {once: true});
    library.addEventListener('load', () => {
      if (!window.Hls?.isSupported()) {
        useMp4();
        return;
      }

      hls = new window.Hls({
        autoStartLoad: false,
        maxBufferLength: 12,
        maxMaxBufferLength: 20,
        backBufferLength: 12,
      });
      stopped = true;
      hls.on(window.Hls.Events.MANIFEST_PARSED, playIfVisible);
      hls.on(window.Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) useMp4();
      });
      hls.loadSource(playlist.href);
      hls.attachMedia(player);
    }, {once: true});
    document.head.append(library);
  }, {once: true});
})();
