// Where each interactive tool appears: subject, week, and the topic it belongs to.
export const labs = [
  { s: 'os', w: 4, at: /Round Robin/i, id: 'scheduler', title: 'CPU scheduling simulator', text: 'Change the numbers, pick an algorithm and watch the CPU timeline.' },
  { s: 'os', w: 11, at: /replacement/i, id: 'paging', title: 'Page replacement, step by step', text: 'Press Next to load one page at a time. Guess the victim before you press.' },
  { s: 'os', w: 15, at: /^LOOK/i, id: 'disk', title: 'Disk arm simulator', text: 'See how far the arm moves with each algorithm.' },
  { s: 'hci', w: 8, at: /WCAG/i, id: 'contrast', title: 'Contrast checker', text: 'Pick a text colour and a background. Does it pass WCAG?' },
  { s: 'hci', w: 15, at: /order matters/i, id: 'transform', title: 'Order of transformations', text: 'Turn and move the shape, then swap the order and compare.' },
  { s: 'hci', w: 16, at: /Bezier/i, id: 'bezier', title: 'Bezier curve playground', text: 'Drag the four control points, then move t to see how the point is found.' },
  { s: 'ca', w: 8, at: /mapping methods/i, id: 'cache', title: 'Cache address splitter', text: 'Type a 16-bit address and see its tag, line or set, and word.' },
  { s: 'ca', w: 13, at: /^Speedup/i, id: 'pipeline', title: 'Pipeline timing', text: 'Compare a pipeline with a CPU that finishes one instruction at a time.' },
  { s: 'web', w: 4, at: /byte by byte/i, id: 'chunked', title: 'Chunked encoder', text: 'Type a message. Each line becomes one chunk with its size in hexadecimal.' },
  { s: 'web', w: 6, at: /specificity/i, id: 'specificity', title: 'Specificity calculator', text: 'Write two selectors and see which one wins.' },
  { s: 'mad', w: 3, at: /lifecycle/i, id: 'lifecycle', title: 'Activity lifecycle', text: 'Do something to the app and see which callbacks Android runs.' },
  { s: 'mad', w: 7, at: /^dp/i, id: 'dp', title: 'dp to pixel converter', text: 'The same dp size needs more pixels on a sharper screen.' },
  { s: 'mgmt', w: 11, at: /Expectancy/i, id: 'expectancy', title: 'Motivation calculator', text: 'Set one value to 0 and see what happens to the whole result.' },
  { s: 'mgmt', w: 13, at: /Thomas/i, id: 'conflict', title: 'Find the conflict style', text: 'Move the two sliders and see which style you land on.' },
];
