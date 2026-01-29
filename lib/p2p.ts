import Peer, { type SignalData } from 'simple-peer';

export const ROOM_STORAGE_PREFIX = 'taskflow-room:';

export const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export function generateRoomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function generateRoomPassword(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

export function encodeSignal(signal: SignalData): string {
  const json = JSON.stringify(signal);
  // URL-safe base64 to make copy/paste less error-prone
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

export function decodeSignal(encoded: string): SignalData {
  const normalized = encoded.replaceAll('-', '+').replaceAll('_', '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const json = decodeURIComponent(escape(atob(normalized + pad)));
  return JSON.parse(json) as SignalData;
}

export function createPeer(opts: { initiator: boolean }) {
  return new Peer({
    initiator: opts.initiator,
    trickle: false,
    config: RTC_CONFIG,
  });
}

