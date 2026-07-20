import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, TextInput, Switch } from 'react-native';
import { useFeeders } from '../../context/FeederContext';
import { Feeder } from '../../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/components/useColorScheme';

export default function ListScreen() {
  const { feeders, updateFeeder } = useFeeders();
  const colorScheme = useColorScheme() ?? 'light';

  const isDark = colorScheme === 'dark';

  const renderItem = ({ item }: { item: Feeder }) => {
    const isUnavailable = !item.isAvailable;
    return (
      <View style={[styles.card, isDark ? styles.darkCard : styles.lightCard, isUnavailable && styles.unavailableCard]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, isDark && styles.darkText]}>{item.name}</Text>
          <Switch
            value={item.isAvailable}
            onValueChange={(val) => updateFeeder(item.id, { isAvailable: val })}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={item.isAvailable ? '#f5dd4b' : '#f4f3f4'}
          />
        </View>

        <View style={styles.cardBody}>
          <Text style={[styles.labelText, isDark && styles.darkText]}>Fullness: {item.fullness}%</Text>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => updateFeeder(item.id, { fullness: Math.max(0, item.fullness - 10) })}
              disabled={isUnavailable}
            >
              <Ionicons name="remove" size={20} color="white" />
            </TouchableOpacity>

            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${item.fullness}%`, backgroundColor: getProgressColor(item.fullness) }]} />
            </View>

            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => updateFeeder(item.id, { fullness: Math.min(100, item.fullness + 10) })}
              disabled={isUnavailable}
            >
              <Ionicons name="add" size={20} color="white" />
            </TouchableOpacity>
          </View>
          <Text style={styles.updatedText}>Updated: {item.lastUpdated}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, isDark ? styles.darkContainer : styles.lightContainer]}>
      <Text style={[styles.header, isDark && styles.darkText]}>Manage Feeders</Text>
      <FlatList
        data={feeders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const getProgressColor = (fullness: number) => {
  if (fullness < 20) return '#F44336';
  if (fullness < 50) return '#FFEB3B';
  if (fullness < 80) return '#2196F3';
  return '#4CAF50';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  lightContainer: {
    backgroundColor: '#F5F5F5',
  },
  darkContainer: {
    backgroundColor: '#121212',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    margin: 20,
    marginTop: 60,
  },
  listContent: {
    padding: 15,
  },
  card: {
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  lightCard: {
    backgroundColor: 'white',
  },
  darkCard: {
    backgroundColor: '#1E1E1E',
  },
  unavailableCard: {
    opacity: 0.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  darkText: {
    color: '#E0E0E0',
  },
  cardBody: {
    marginTop: 5,
  },
  labelText: {
    fontSize: 16,
    marginBottom: 10,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    backgroundColor: '#FF8A65',
    padding: 8,
    borderRadius: 10,
  },
  progressBarBg: {
    flex: 1,
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    marginHorizontal: 15,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  updatedText: {
    marginTop: 15,
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
});
