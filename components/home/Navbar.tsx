import { Animated } from 'react-native';
import { AppHeader } from '@/components/shared/AppHeader';

type NavbarProps = {
  scrollY?: Animated.Value;
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  showMessages?: boolean;
  onSearchPress?: () => void;
};

export function Navbar({ 
  scrollY, 
  title = 'Thriftz',
  subtitle,
  showSearch = true,
  showMessages = true,
  onSearchPress,
}: NavbarProps) {
  return (
    <AppHeader 
      scrollY={scrollY}
      title={title}
      subtitle={subtitle}
      showSearch={showSearch}
      showWishlist={true}
      showNotifications={true}
      showMessages={showMessages}
      onSearchPress={onSearchPress}
    />
  );
}

