const createTextSource = (text: string) => {
  const source = document.createElement('span');
  source.ariaHidden = 'true';
  source.textContent = text;
  Object.assign(source.style, {
    clipPath: 'inset(50%)',
    position: 'fixed',
    top: '0',
    userSelect: 'text',
    webkitUserSelect: 'text',
    whiteSpace: 'pre',
  });
  return source;
};

// An open modal makes everything outside it inert, so its text cannot be selected.
const getSelectableParent = () =>
  [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;

export const copySelectedText = (text: string): boolean => {
  const source = createTextSource(text);
  let hasCopied = false;
  source.addEventListener('copy', (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.clipboardData?.setData('text/plain', text);
    hasCopied = event.clipboardData !== null;
  });
  getSelectableParent().append(source);

  try {
    const selection = window.getSelection();
    selection?.selectAllChildren(source);
    const isAccepted = document.execCommand('copy');
    selection?.removeAllRanges();
    return isAccepted && hasCopied;
  } catch {
    return false;
  } finally {
    source.remove();
  }
};
