import { useColorScheme } from '@/components/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeeders } from '../../context/FeederContext';
import { Feeder } from '../../data/mockData';

const getMarkerColor = (fullness: number, isAvailable: boolean) => {
  if (!isAvailable) return '#9E9E9E';
  if (fullness < 20) return '#F44336';
  if (fullness < 50) return '#FFC107';
  if (fullness < 80) return '#2196F3';
  return '#4CAF50';
};

// 1. EXTRACTED & MEMOIZED COMPONENT
// React.memo ensures this card ONLY re-renders if its specific 'item' data changes.
const FeederCard = React.memo(({ 
  item, 
  isDark, 
  onRoutePress 
}: { 
  item: Feeder; 
  isDark: boolean; 
  onRoutePress: (name: string) => void 
}) => {
  return (
    <View style={[styles.card, isDark ? styles.darkCard : styles.lightCard]}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, isDark && styles.darkText]}>{item.name}</Text>
          <Text style={[styles.cardSub, isDark && { color: '#aaa' }]}>
            {item.isAvailable ? '✅ Available' : '❌ Unavailable'}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.routeBtn}
          onPress={() => onRoutePress(item.name)}
        >
          <Ionicons name="navigate" size={16} color="white" />
          <Text style={styles.routeBtnText}>Route</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.fullnessSection}>
        <Text style={[styles.fullnessLabel, isDark && styles.darkText]}>Fullness</Text>
        <View style={styles.fullnessBarBg}>
          <View 
            style={[
              styles.fullnessBarFill, 
              { width: `${item.fullness}%`, backgroundColor: getMarkerColor(item.fullness, item.isAvailable) }
            ]} 
          />
        </View>
        <Text style={[styles.fullnessPercent, { color: getMarkerColor(item.fullness, item.isAvailable) }]}>
          {item.fullness}%
        </Text>
      </View>
      
      <Text style={styles.updatedText}>Last updated: {item.lastUpdated}</Text>
    </View>
  );
});

export default function FeedersListScreen() {
  const { feeders } = useFeeders();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const [searchQuery, setSearchQuery] = useState('');

  // 2. MEMOIZE THE FILTERING LOGIC
  const filteredFeeders = useMemo(() => {
    return feeders.filter((feeder) => 
      feeder.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [feeders, searchQuery]);

  // 3. CALLBACK FOR ROUTING
  // useCallback prevents the function from being recreated on every render,
  // which would break the React.memo optimization on the child cards.
  const handleRoutePress = useCallback((feederName: string) => {
    router.push({
      pathname: '/(tabs)/route',
      params: { 
        destinationId: feederName,
        autoStart: 'true'
      }
    });
  }, [router]);

  // 4. CALLBACK FOR RENDER ITEM
  const renderItem = useCallback(({ item }: { item: Feeder }) => (
    <FeederCard 
      item={item} 
      isDark={isDark} 
      onRoutePress={handleRoutePress} 
    />
  ), [isDark, handleRoutePress]);

  return (
    <SafeAreaView style={[styles.container, isDark ? { backgroundColor: '#121212' } : { backgroundColor: '#f5f5f5' }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>Feeders Directory</Text>
        <View style={[styles.searchContainer, isDark ? styles.darkSearch : styles.lightSearch]}>
          <Ionicons name="search" size={20} color={isDark ? '#aaa' : '#666'} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, isDark && styles.darkText]}
            placeholder="Search by area or feeder name..."
            placeholderTextColor={isDark ? '#888' : '#999'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing" 
          />
        </View>
      </View>

      <FlatList
        data={filteredFeeders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        // 5. FLATLIST PERFORMANCE PROPS
        initialNumToRender={10} // Only render the first 10 items initially
        maxToRenderPerBatch={10} // Render items in batches of 10 while scrolling
        windowSize={5} // Keep 5 "screens" worth of items in memory, unmount the rest
        removeClippedSubviews={true} // Unmount items that are far off-screen
        
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={isDark ? '#555' : '#ccc'} />
            <Text style={[styles.emptyStateText, isDark && { color: '#888' }]}>
              No feeders found matching "{searchQuery}"
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 12, height: 44 },
  lightSearch: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0' },
  darkSearch: { backgroundColor: '#1E1E1E', borderWidth: 1, borderColor: '#333' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16 },
  listContent: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { padding: 16, borderRadius: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
  lightCard: { backgroundColor: 'white' },
  darkCard: { backgroundColor: '#1E1E1E' },
  darkText: { color: '#E0E0E0' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  cardTitle: { fontSize: 17, fontWeight: 'bold' },
  cardSub: { fontSize: 13, color: '#666', marginTop: 4 },
  routeBtn: { backgroundColor: '#FF8A65', flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  routeBtnText: { color: 'white', fontWeight: 'bold', fontSize: 13, marginLeft: 4 },
  fullnessSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  fullnessLabel: { fontSize: 13, fontWeight: '600', marginRight: 10 },
  fullnessBarBg: { flex: 1, height: 6, backgroundColor: '#E0E0E0', borderRadius: 3, overflow: 'hidden' },
  fullnessBarFill: { height: '100%', borderRadius: 3 },
  fullnessPercent: { fontSize: 14, fontWeight: 'bold', marginLeft: 10, width: 40, textAlign: 'right' },
  updatedText: { fontSize: 11, color: '#888' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyStateText: { marginTop: 12, fontSize: 16, color: '#999', textAlign: 'center' },
});