import { View, Text, StyleSheet } from 'react-native';

export default function TrailRouteMapWeb() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trail Route Map</Text>
      <Text style={styles.subtitle}>
        Interactive GPS trail map is available on the Traylz iOS and Android apps.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(128, 128, 128, 0.12)',
    marginVertical: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
});
