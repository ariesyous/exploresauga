const paths = {
  move: '<path d="M12 2v20m-4-16 4-4 4 4m-8 12 4 4 4-4M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
  wheel:
    '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2.3"/><path d="M2 11c5-2 15-2 20 0M3 13c5 1 7 4 8 9m2 0c1-5 3-8 8-9"/>',
  photo:
    '<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-5 3 3 5-6 6 7"/>',
  Fly: '<path d="M12 2 1.7 20l10.3-4.8L22.3 20 12 2Zm0 0v13.2"/>',
  Drive: '<path d="m3 10 2.5-6h13l2.5 6v8H3Zm0 0h18M6 14h2m8 0h2M5 18v2m14-2v2M3 9H1m20 0h2"/>',
  pin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 23S3 14.2 3 9.8a9 9 0 1 1 18 0C21 14.2 12 23 12 23ZM8.5 9.7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0"/>',
  Walk: '<circle cx="13.8" cy="3.6" r="2.4" fill="currentColor" stroke="none"/><path d="m7.7 21.5 2.9-5.4 1.9-8.5-4.1 1.7-1.9 3.4m5.7-4.8 2.2 3.8 3.4 1.3m-6.5.5 4.4 3.2 1 4.5" stroke-width="2.6"/>',
  Bike: '<circle cx="5.1" cy="16.7" r="4.2"/><circle cx="19.1" cy="16.7" r="4.2"/><path d="m5.1 16.7 4.6-8.1 3 7.9H5.1m7.6 0 4.5-8-7.5.1m9.4 8.1-3.2-12H13M6.8 6h4"/>',
  Scooter:
    '<circle cx="4.4" cy="18.7" r="3.1"/><circle cx="19.9" cy="18.7" r="3.1"/><path d="M4.4 18.7h7.9l6-7M20 18.7 16.5 4h-4.4m4.1 2.8 1.6-.3"/>',
  gear: '<path d="m10 2-.6 2.4-2.1.9-2.2-1.2-2.2 3.7 1.8 1.8v3L2.8 14l2.1 4.1 2.5-.7 2.1 1.2.6 3h4l.5-2.9 2-1.3 2.5.8 2.2-4.1-1.9-1.6V10l1.8-1.7-2.1-4-2.5 1-2.1-1L14 2z"/><circle cx="12" cy="11.9" r="3.1"/>',
  help: '<path d="M7.2 8c-.2-5.9 9.6-6.6 9.6-.4 0 3.8-4.8 3.7-4.8 7" stroke-width="3.2"/><circle cx="12" cy="19.6" r="1.96" fill="currentColor" stroke="none"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  expand: '<path d="M14 4h6v6m0-6-6.5 6.5M10 20H4v-6m0 6 6.5-6.5"/>',
  map: '<path d="m2.5 5 6.3-2.5 6.4 2.6 6.3-2.6v16l-6.3 2.9-6.4-2.8-6.3 2.8Zm6.3-2.5v16m6.4-13.4v16"/>',
  target:
    '<circle cx="12" cy="12" r="7.8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
  check: '<path d="m4.5 12 5 5L20 6.5" stroke-width="3"/>',
  reset: '<path d="M3.4 10A8.6 8.6 0 1 1 5 17M3.4 4v6h6"/>',
  camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
  mouse: '<rect x="5" y="1.5" width="14" height="21" rx="7"/><path d="M12 6v4"/>',
  star: '<path d="m12 2.2 3.2 6 6.8 1.1-4.9 4.8 1.1 6.9-6.2-3.1L5.8 21l1.1-6.9L2 9.3l6.8-1.1z" fill="currentColor" stroke-width="1.5"/>',
  eye: '<path d="M1 12S5 5 12 5s11 7 11 7-4 7-11 7-11-7-11-7Z"/><circle cx="12" cy="12" r="3"/>',
  flag: '<path d="M5 22V3m0 1c5-3 9 3 15 0v10c-6 3-10-3-15 0"/>',
  share: '<path d="M12 15V2m-5 5 5-5 5 5M4 12v9h16v-9"/>',
  compass: '<path d="m21 2-6.6 19-3-8-8.2-3.4Z" fill="currentColor"/>',
}
export type Icon = keyof typeof paths
export function icon(key: Icon) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[key] +
    '</svg>'
  )
}
