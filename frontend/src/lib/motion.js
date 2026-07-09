export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export const pageTransition = {
  duration: 0.2,
  ease: 'easeOut',
};

export const sidebarVariants = {
  closed: { x: '-100%' },
  open: { x: 0 },
};
