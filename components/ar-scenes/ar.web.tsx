import { View, Text, StyleSheet } from 'react-native';

export default function ARScreenWeb() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>AR Experience</Text>
      <Text style={styles.subtitle}>
        Augmented Reality mode is available on the Traylz iOS and Android mobile apps.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
  subtitle: { fontSize: 16, textAlign: 'center', opacity: 0.7 },
});
