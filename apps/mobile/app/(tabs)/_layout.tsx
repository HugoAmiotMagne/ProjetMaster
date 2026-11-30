import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';

import { colors, Loading } from '@/components/ui';
import { useSession } from '@/lib/session';

const icon = (symbol: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }} accessibilityElementsHidden importantForAccessibility="no">
        {symbol}
      </Text>
    );
  };

export default function TabsLayout() {
  const { status } = useSession();
  if (status === 'loading') {
    return <Loading />;
  }
  if (status === 'signedOut') {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.text },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.brandDark,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Suivi', tabBarIcon: icon('📊') }} />
      <Tabs.Screen name="fridge" options={{ title: 'Frigo', tabBarIcon: icon('🧊') }} />
      <Tabs.Screen name="recipes" options={{ title: 'Recettes', tabBarIcon: icon('🍽️') }} />
      <Tabs.Screen name="shopping" options={{ title: 'Courses', tabBarIcon: icon('🛒') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
