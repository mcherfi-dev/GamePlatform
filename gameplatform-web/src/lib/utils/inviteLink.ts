export function buildInviteLink(lobbyCode: string): string {
  return `${globalThis.location.origin}/lobby/${encodeURIComponent(lobbyCode)}`;
}
