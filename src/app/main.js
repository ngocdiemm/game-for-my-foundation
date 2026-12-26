/* Start of the game. */
const startGame = (savedState) => {
  progress.load(savedState?.P);
  initHome();
  initBackup();
  initRouter();
  handleRoute();
};

/* On claude.ai the page can be swapped for a newer version while it is open; keep the progress then. */
const hotReload = window.claude?.hot;
try {
  hotReload?.snapshot?.(() => ({ P: progress.data }));
} catch (error) {
  /* not available: progress comes from localStorage */
}
if (hotReload?.ready) hotReload.ready(startGame);
else startGame(hotReload?.data);
