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

export const walletCardVariant = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      delay: index * 0.1,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
  hover: {
    y: -2,
    transition: {
      duration: 0.2,
      ease: "easeOut" as const,
    },
  },
};

export const transactionRowVariant = {
  initial: { opacity: 0, x: -10 },
  animate: (index: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      delay: 0.2 + index * 0.05,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export const balanceReveal = {
  hidden: { opacity: 0, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.3,
      ease: "easeOut" as const,
    },
  },
};

export const walletContainerStagger = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const dialogContentVariant = {
  initial: { opacity: 0, scale: 0.95, y: 10 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: {
      duration: 0.2,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export const dialogFormFieldVariant = {
  initial: { opacity: 0, y: 10 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      delay: 0.1 + index * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export const cardStaggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      delay: 0.2 + index * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

/** Seamless clockwise rotation for MWML invest success sheet (background layer only). */
export const successCheckBackgroundSpinTransition = {
  duration: 12,
  repeat: Infinity,
  ease: "linear" as const,
} as const;
