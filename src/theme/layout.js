export const TAB_BAR_HEIGHT = 66;
export const TAB_BAR_BOTTOM_GAP = 12;
export const SCREEN_BOTTOM_GAP = 18;

export const safeBottomInset = insets => Math.max(Number(insets?.bottom) || 0, 0);

export const tabBarBottomOffset = insets => safeBottomInset(insets) + TAB_BAR_BOTTOM_GAP;

export const screenBottomPadding = insets =>
  tabBarBottomOffset(insets) + TAB_BAR_HEIGHT + SCREEN_BOTTOM_GAP;
