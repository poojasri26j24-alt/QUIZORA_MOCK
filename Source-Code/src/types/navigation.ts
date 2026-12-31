export type TabRoute = 'home' | 'analytics' | 'settings';

export interface NavTabItem {
  route: TabRoute;
  label: string;
  icon: string;
}
