const CONTROL_TYPES = ['button', 'checkbox', 'color', 'file', 'radio', 'range'];

export const isEditingText = (target: EventTarget | null): boolean =>
  target instanceof HTMLTextAreaElement ||
  (target instanceof HTMLInputElement && !CONTROL_TYPES.includes(target.type));
