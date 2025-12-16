export const sidebarSlideIn = {
  initial: { x: -280, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -280, opacity: 0 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export const fadeInScale = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const },
};

export const staggerChildren = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export const navItemVariant = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export const headerSlideDown = {
  initial: { y: -20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
};

export const contentFadeIn = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] as const },
};

export const marketStatusPulse = {
  animate: {
    scale: [1, 1.1, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  },
};

export const themeToggleIndicator = {
  light: {
    x: 0,
    transition: {
      type: "spring" as const,
      stiffness: 500,
      damping: 30,
    },
  },
  dark: {
    x: "100%",
    transition: {
      type: "spring" as const,
      stiffness: 500,
      damping: 30,
    },
  },
};

export const sectionFadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      delay: 0.1 + index * 0.1,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};
