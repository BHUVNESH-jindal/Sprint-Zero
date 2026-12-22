// Small icons drawn on an integer grid so the edges stay sharp at any DPI.
const artwork = {
  signup: `<path fill="#ab81ff" d="M7 1h4v1h3v1h3v8h-1v2h-2v2h-2v1h-2v1H8v-1H6v-1H4v-2H2v-2H1V3h3V2h3z"/>
    <path fill="#693ae5" d="M7 3h4v1h4v6h-1v2h-2v2h-2v1H8v-1H6v-2H4v-2H3V4h4z"/>
    <path fill="#905aff" d="M3 4h4V3h2v12H8v-1H6v-2H4v-2H3z"/>
    <path fill="#e4d9ff" d="M7 1h4v1H7v1H4v1H2v4H1V3h3V2h3zM5 8h2v1h1v1h1V8h1V7h1V6h2v2h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5z"/>`,
  inventory: `<path fill="#55f6de" d="M8 1h2v1h3v1h2v1h2v10h-2v1h-2v1h-3v1H8v-1H5v-1H3v-1H1V4h2V3h2V2h3z"/>
    <path fill="#19bfae" d="M1 5h2v1h2v1h3v1h1v9H8v-1H5v-1H3v-1H1z"/>
    <path fill="#117887" d="M17 5h-2v1h-2v1h-3v1H9v9h1v-1h3v-1h2v-1h2z"/>
    <path fill="#b8fff2" d="M8 1h2v1H8v1H5v1H3v1H1V4h2V3h2V2h3zM4 6h2v5H4z"/>
    <path fill="#358c99" d="M4 5h2V4h2V3h3V2h2v1h2v1h-3v1H9v1H7v1H4z"/>
    <path fill="#3fcdbe" d="M11 13h2v-1h2v1h-2v1h-2z"/>`,
  api: `<path fill="#ff9435" d="M11 0h4v3h-2v3h-1v1h5v2h-2v2h-2v2h-2v2H9v2H6v-2h1v-4H2V9h1V7h2V5h2V3h2V1h2z"/>
    <path fill="#ffcd55" d="M11 0h3v2h-2v2h-2v2H9v2h6v1h-2v2h-2v2H9v2H7v-4H2V9h1V7h2V5h2V3h2V1h2z"/>
    <path fill="#fff6ab" d="M11 0h2v1h-2v2H9v2H7v2H5v2H3V7h2V5h2V3h2V1h2zM3 9h5v1H3z"/>`,
  trophy: `<path fill="#ffad27" d="M4 2h10v1h4v5h-1v1h-1v1h-3v1h-2v1h-1v2h3v2H5v-2h3v-2H7v-1H5v-1H2V9H1V8H0V3h4zm0 3H2v2h1v1h1zm10 0v3h1V7h1V5z" fill-rule="evenodd"/>
    <path fill="#ffdf66" d="M4 2h8v6h-1v2H7V9H5V7H4zM5 14h6v1H5z"/>
    <path fill="#fff7bf" d="M5 3h2v4H5z"/><path fill="#ca7330" d="M5 16h8v1H5z"/>`,
  wave: `<path fill="#e58a2a" d="M3 3h2v2h1V2h2v2h1V1h2v3h1V3h2v7h1V8h2v5h-2v2h-2v2H7v-1H5v-2H4v-3H3V9H2V6h1z"/>
    <path fill="#ffce55" d="M3 3h2v2h1V2h2v3h1V1h2v4h1V3h2v7h1V8h2v3h-1v1h-2v2h-2v2H7v-1H5v-3H4V9H3V7H2V6h2V3z"/>
    <path fill="#ffed9a" d="M6 2h1v5H6zM9 1h1v5H9zM12 3h1v4h-1zM4 9h1v3H4z"/>
    <path fill="#e99c36" d="M14 9h-2v1h-2v2H9v2h1v-2h1v-1h2v-1h1z"/>
    <path fill="#ad94ff" d="M0 11h1v2h1v2H1v-2H0zM15 2h1v1h1v2h-1V3h-1z"/>`,
}
export function sprite(name) {
  if (!artwork[name]) return ''
  return `<svg class="pixel ${name}" aria-hidden="true" viewBox="0 0 18 18" width="48" height="48" shape-rendering="crispEdges">${artwork[name]}</svg>`
}
