// Native import keeps the drawings as separately cacheable, same-origin files.
// The framework's client bundles contain only the small viewport controls.
export function artModule<T>(url: string): Promise<T> {
  return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url);
}

export function labelMotion(button: HTMLButtonElement, paused: boolean, subject: string) {
  const action = `${paused ? "Play" : "Pause"} ${subject}`;
  button.toggleAttribute("data-paused", paused);
  button.setAttribute("aria-label", action);
  button.title = action;
}
