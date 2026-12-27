/** Where a phone's visitor stood along the home page's doorways when they left it (0 to 4), and which doors they had
 *  opened. Kept for as long as the site stays open: Back brings them to that doorway, not to the whole film again. */
export const left: { at: { u: number; open: boolean[] } | null } = { at: null }
