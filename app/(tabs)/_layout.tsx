import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabIconType = 'home' | 'saved' | 'pin' | 'search' | 'profile';

/**
 * Geometric, crisp minimalist icon definitions rendered with React Native views
 */
function MinimalistTabIcon({ type, focused }: { type: TabIconType; focused: boolean }) {
  const activeColor = '#38E8E1';
  const inactiveColor = '#5A6275';
  const color = focused ? activeColor : inactiveColor;

  if (type === 'home') {
    // 1. Home Icon
    return (
      <View style={styles.iconContainer}>
        <View style={[styles.homeRoof, { borderBottomColor: color }]} />
        <View
          style={[
            styles.homeBody,
            {
              borderColor: color,
              backgroundColor: focused ? 'rgba(56, 232, 225, 0.15)' : 'transparent',
            },
          ]}
        >
          <View style={[styles.homeDoor, { backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  if (type === 'saved') {
    // 2. Saved Trails (Bookmark Ribbon)
    return (
      <View style={styles.iconContainer}>
        <View
          style={[
            styles.bookmarkBody,
            {
              borderColor: color,
              backgroundColor: focused ? 'rgba(56, 232, 225, 0.18)' : 'transparent',
            },
          ]}
        >
          <View style={[styles.bookmarkLine, { backgroundColor: color }]} />
        </View>
        <View style={styles.bookmarkNotch} />
      </View>
    );
  }

  if (type === 'pin') {
    // 3. Active Route Pin (Map Beacon)
    return (
      <View style={styles.iconContainer}>
        <View
          style={[
            styles.pinHead,
            {
              borderColor: color,
              backgroundColor: focused ? 'rgba(56, 232, 225, 0.22)' : 'transparent',
            },
          ]}
        >
          <View style={[styles.pinInnerDot, { backgroundColor: color }]} />
        </View>
        <View style={[styles.pinTip, { borderTopColor: color }]} />
      </View>
    );
  }

  if (type === 'search') {
    // 4. Search Icon (Magnifying Glass)
    return (
      <View style={styles.iconContainer}>
        <View
          style={[
            styles.searchGlass,
            {
              borderColor: color,
              backgroundColor: focused ? 'rgba(56, 232, 225, 0.18)' : 'transparent',
            },
          ]}
        />
        <View style={[styles.searchStem, { backgroundColor: color }]} />
      </View>
    );
  }

  // 5. Profile Icon (User Avatar)
  return (
    <View style={styles.iconContainer}>
      <View
        style={[
          styles.profileHead,
          {
            borderColor: color,
            backgroundColor: focused ? 'rgba(56, 232, 225, 0.25)' : 'transparent',
          },
        ]}
      />
      <View
        style={[
          styles.profileTorso,
          {
            borderColor: color,
            backgroundColor: focused ? 'rgba(56, 232, 225, 0.15)' : 'transparent',
          },
        ]}
      />
    </View>
  );
}

interface TabItemConfig {
  id: string;
  name: string;
  route: string | null;
  type: TabIconType;
}

const TAB_ITEMS: TabItemConfig[] = [
  { id: 'tab_home', name: 'Home', route: 'index', type: 'home' },
  { id: 'tab_saved', name: 'Saved Trails', route: 'favourites', type: 'saved' },
  { id: 'tab_pin', name: 'Active Route Pin', route: 'active', type: 'pin' },
  { id: 'tab_search', name: 'Search', route: null, type: 'search' },
  { id: 'tab_profile', name: 'Profile', route: 'journal', type: 'profile' },
];

interface FloatingTabBarProps {
  state: any;
  descriptors: any;
  navigation?: any;
  emitter?: any;
  navigateToTab?: (routeKey: string) => void;
}

function FloatingTabBar({
  state,
  navigation,
  emitter,
  navigateToTab,
}: FloatingTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'ios' ? 20 : 12);
  const currentRouteName = state.routes[state.index]?.name;

  return (
    <View
      style={[
        styles.floatingContainer,
        {
          bottom: bottomInset,
        },
      ]}
    >
      {TAB_ITEMS.map((item) => {
        const isFocused = item.route ? currentRouteName === item.route : false;

        const onPress = () => {
          if (!item.route) {
            // Search opens discovery / explore view
            router.push('/category/explore' as any);
            return;
          }

          const targetRoute = state.routes.find((r: any) => r.name === item.route);
          if (!targetRoute) return;

          if (navigation?.emit) {
            const event = navigation.emit({
              type: 'tabPress',
              target: targetRoute.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(targetRoute.name);
            }
          } else if (emitter?.emit) {
            const event = emitter.emit({
              type: 'tabPress',
              target: targetRoute.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented && typeof navigateToTab === 'function') {
              navigateToTab(targetRoute.key);
            }
          } else if (typeof navigateToTab === 'function') {
            navigateToTab(targetRoute.key);
          } else if (navigation?.navigate) {
            navigation.navigate(targetRoute.name);
          }
        };

        return (
          <Pressable
            key={item.id}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            accessibilityState={isFocused ? { selected: true } : {}}
            style={styles.tabButton}
          >
            <MinimalistTabIcon type={item.type} focused={isFocused} />
            {isFocused ? (
              <View style={styles.activeDot} />
            ) : (
              <View style={styles.inactiveDotSpacer} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        sceneStyle: { backgroundColor: '#0A0A0C' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarShowLabel: false,
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Saved Trails',
          tabBarShowLabel: false,
        }}
      />
      <Tabs.Screen
        name="active"
        options={{
          title: 'Active Route Pin',
          tabBarShowLabel: false,
        }}
      />
      <Tabs.Screen
        name="active-trail"
        options={{
          href: null,
          tabBarShowLabel: false,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Profile',
          tabBarShowLabel: false,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 56,
    backgroundColor: 'rgba(12, 13, 16, 0.94)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(56, 232, 225, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  iconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  // Home Icon styles
  homeRoof: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginBottom: 1,
  },
  homeBody: {
    width: 13,
    height: 9,
    borderWidth: 1.5,
    borderTopWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  homeDoor: {
    width: 3.5,
    height: 4.5,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  // Saved Trails (Bookmark) styles
  bookmarkBody: {
    width: 13,
    height: 16,
    borderWidth: 1.5,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    alignItems: 'center',
    paddingTop: 3,
  },
  bookmarkLine: {
    width: 6,
    height: 1.5,
    borderRadius: 1,
  },
  bookmarkNotch: {
    position: 'absolute',
    bottom: 2.5,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'rgba(12, 13, 16, 0.94)',
  },
  // Active Route Pin styles
  pinHead: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinInnerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  pinTip: {
    width: 0,
    height: 0,
    borderLeftWidth: 3.5,
    borderRightWidth: 3.5,
    borderTopWidth: 4.5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  // Search Icon styles
  searchGlass: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 1.5,
    marginTop: -2,
    marginLeft: -2,
  },
  searchStem: {
    width: 2,
    height: 6,
    borderRadius: 1,
    position: 'absolute',
    bottom: 2,
    right: 3,
    transform: [{ rotate: '-45deg' }],
  },
  // Profile Icon styles
  profileHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    marginBottom: 1.5,
  },
  profileTorso: {
    width: 14,
    height: 7,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderWidth: 1.5,
    borderBottomWidth: 0,
  },
  // Indicator dot styles
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#38E8E1',
    marginTop: 3,
  },
  inactiveDotSpacer: {
    width: 4,
    height: 4,
    marginTop: 3,
    opacity: 0,
  },
});
