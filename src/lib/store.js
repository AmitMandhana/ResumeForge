// Module-level store — persists across React Router page navigations (SPA)
let _state = null;

export function setAppState(state) {
  _state = state;
}

export function getAppState() {
  return _state;
}

export function clearAppState() {
  _state = null;
}
