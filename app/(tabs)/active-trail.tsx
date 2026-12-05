import React from 'react';
import { Redirect } from 'expo-router';

export default function ActiveTrailRedirect() {
  return <Redirect href="/(tabs)/active" />;
}
