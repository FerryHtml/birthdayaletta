export const CELEBRATE_EVENT = "aletta-little-celebration";

export function celebrate(element?: HTMLElement) {
  const bounds = element?.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent(CELEBRATE_EVENT, {
    detail: bounds ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 } : undefined,
  }));
}
