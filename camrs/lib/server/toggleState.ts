import "server-only";

let queueEnabled = true;

export function getToggleEnabled(): boolean { 
    return queueEnabled; 
}

export function setToggleEnabled(enabled: boolean): boolean {
  queueEnabled = enabled;
  return queueEnabled;
}