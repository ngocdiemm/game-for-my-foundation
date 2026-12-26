/* Copy progress to another device with a text code. */
const initBackup = () => {
  const field = $('#backup-code');
  const status = $('#backup-status');

  $('#backup-copy').onclick = () => {
    field.value = progress.toBackupCode();
    field.focus();
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy'); // also works when the page is opened as a local file
    } catch (error) {
      /* the code stays selected, so the player can copy it by hand */
    }
    status.textContent = copied
      ? 'Copied. Keep this code somewhere safe, such as a note to yourself.'
      : 'Your code is selected. Copy it and keep it somewhere safe.';
  };

  $('#backup-restore').onclick = () => {
    if (!progress.restore(field.value)) {
      status.textContent = `This is not a complete progress code. Paste the whole code, starting with ${BACKUP_PREFIX}`;
      return;
    }
    renderHome();
    status.textContent = 'Restored. Your stars are back.';
  };
};
