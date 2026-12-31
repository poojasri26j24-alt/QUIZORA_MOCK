import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { TopicDetailScreen } from '../../src/screens';
import { CategoryId } from '../../src/types';

export default function TopicDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TopicDetailScreen categoryId={(id as CategoryId) ?? 'indian_culture'} />;
}
