import { useColorScheme } from '@/components/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useFeeders } from '../../context/FeederContext';
import { Feeder } from '../../data/mockData';

const { width, height } = Dimensions.get('window');

const getMarkerColor = (fullness: number, isAvailable: boolean) => {
  if (!isAvailable) return '#9E9E9E';
  if (fullness < 20) return '#F44336';
  if (fullness < 50) return '#FFC107';
  if (fullness < 80) return '#2196F3';
  return '#4CAF50';
};

const buildMapHTML = (feeders: Feeder[], isDark: boolean) => {
  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const markersJS = feeders
    .map((f) => {
      const color = getMarkerColor(f.fullness, f.isAvailable);
      const opacity = f.isAvailable ? 1 : 0.4;
      return `
        (function(){
          var icon = L.divIcon({
            className: 'custom-marker',
            html: '<div style="background:${color};width:28px;height:28px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.35);opacity:${opacity};font-size:12px;color:white;font-weight:bold;">${f.isAvailable ? '🐾' : '✖'}</div>',
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          });
          var marker = L.marker([${f.latitude}, ${f.longitude}], {icon: icon});
          marker.on('click', function(){ window.ReactNativeWebView.postMessage(JSON.stringify({type:'select', id:'${f.id}'})); });
          markers.addLayer(marker);
        })();
      `;
    })
    .join('\n');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js"></script>
  <style>
    * { margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; }
    .custom-marker { background: transparent !important; border: none !important; }
    .marker-cluster-small { background-color: rgba(255,138,101,0.6); }
    .marker-cluster-small div { background-color: rgba(255,138,101,0.9); }
    .marker-cluster-medium { background-color: rgba(255,138,101,0.6); }
    .marker-cluster-medium div { background-color: rgba(255,138,101,0.9); }
    .marker-cluster-large { background-color: rgba(255,87,34,0.6); }
    .marker-cluster-large div { background-color: rgba(255,87,34,0.9); }
    .marker-cluster div { width: 32px; height: 32px; margin-left: 4px; margin-top: 4px; text-align: center; border-radius: 50%; font: 13px "Inter", "Helvetica Neue", Arial, sans-serif; color: white; font-weight: bold; line-height: 32px; }
    .marker-cluster { background-clip: padding-box; border-radius: 50%; }
    .leaflet-popup-content-wrapper { border-radius: 12px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      center: [1.3521, 103.8198],
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
      maxBounds: [[1.15, 103.55], [1.50, 104.10]],
      minZoom: 11
    });
    L.tileLayer('${tileUrl}', { maxZoom: 19 }).addTo(map);

    var markers = L.markerClusterGroup({
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      iconCreateFunction: function(cluster) {
        var count = cluster.getChildCount();
        var size = count < 10 ? 'small' : count < 30 ? 'medium' : 'large';
        return L.divIcon({
          html: '<div>' + count + '</div>',
          className: 'marker-cluster marker-cluster-' + size,
          iconSize: L.point(40, 40)
        });
      }
    });

    ${markersJS}
    map.addLayer(markers);

    map.on('click', function() {
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'deselect'}));
    });
  </script>
</body>
</html>
  `;
};

export default function MapScreen() {
  const { feeders } = useFeeders();
  const [selectedFeederId, setSelectedFeederId] = useState<string | null>(null);
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  const webviewRef = useRef<WebView>(null);
  const router = useRouter();

  const initialFeeders = useRef(feeders).current;

  const html = React.useMemo(() => {
    return buildMapHTML(initialFeeders, isDark);
  }, [isDark]);

  const selectedFeeder = feeders.find((f) => f.id === selectedFeederId) || null;

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'select') {
        setSelectedFeederId(data.id);
      } else if (data.type === 'deselect') {
        setSelectedFeederId(null);
      }
    } catch (e) {}
  }, []);

  const handleRoutePress = () => {
    if (selectedFeeder) {
      setSelectedFeederId(null);
      router.push({
        pathname: '/(tabs)/route',
        params: { 
          mapId: 'Woodlands_Zone1', 
          destinationId: selectedFeeder.name 
        }
      });
    }
  };

  const handleResetMap = () => {
    setSelectedFeederId(null);
    webviewRef.current?.injectJavaScript(`
      map.flyTo([1.3521, 103.8198], 12, { duration: 1 }); 
      true;
    `);
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webviewRef}
        style={styles.map}
        originWhitelist={['*']}
        source={{ html }}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scrollEnabled={false}
      />

      <TouchableOpacity 
        style={[styles.resetBtn, isDark ? styles.darkCard : styles.lightCard]} 
        onPress={handleResetMap}
      >
        <Ionicons name="locate" size={24} color={isDark ? '#E0E0E0' : '#444'} />
      </TouchableOpacity>

      <View style={[styles.legend, isDark ? styles.darkCard : styles.lightCard]}>
        <Text style={[styles.legendTitle, isDark && styles.darkText]}>Fullness</Text>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
          <Text style={[styles.legendLabel, isDark && styles.darkText]}>&lt;20%</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: '#FFC107' }]} />
          <Text style={[styles.legendLabel, isDark && styles.darkText]}>20-50%</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: '#2196F3' }]} />
          <Text style={[styles.legendLabel, isDark && styles.darkText]}>50-80%</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
          <Text style={[styles.legendLabel, isDark && styles.darkText]}>80-100%</Text>
        </View>
      </View>

      {selectedFeeder && (
        <View style={[styles.bottomSheet, isDark ? styles.darkCard : styles.lightCard]}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sheetTitle, isDark && styles.darkText]}>{selectedFeeder.name}</Text>
              <Text style={[styles.sheetSub, isDark && { color: '#aaa' }]}>{selectedFeeder.isAvailable ? '✅ Available' : '❌ Unavailable'}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedFeederId(null)} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={isDark ? '#aaa' : '#666'} />
            </TouchableOpacity>
          </View>

          <View style={styles.fullnessSection}>
            <Text style={[styles.fullnessLabel, isDark && styles.darkText]}>Fullness</Text>
            <View style={styles.fullnessBarBg}>
              <View style={[styles.fullnessBarFill, { width: `${selectedFeeder.fullness}%`, backgroundColor: getMarkerColor(selectedFeeder.fullness, selectedFeeder.isAvailable) }]} />
            </View>
            <Text style={[styles.fullnessPercent, { color: getMarkerColor(selectedFeeder.fullness, selectedFeeder.isAvailable) }]}>{selectedFeeder.fullness}%</Text>
          </View>

          <Text style={[styles.updatedText]}>Last updated: {selectedFeeder.lastUpdated}</Text>

          <TouchableOpacity style={styles.routeBtn} onPress={handleRoutePress}>
            <Ionicons name="navigate" size={20} color="white" />
            <Text style={styles.routeBtnText}>Route Here</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  resetBtn: {
    position: 'absolute', top: 50, left: 12, width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center', elevation: 5,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 3.84,
  },
  legend: {
    position: 'absolute', top: 50, right: 12, padding: 10, borderRadius: 12,
    elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4,
  },
  legendTitle: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  legendDot: { width: 12, height: 12, borderRadius: 6, marginRight: 6 },
  legendLabel: { fontSize: 11 },
  lightCard: { backgroundColor: 'white' },
  darkCard: { backgroundColor: '#1E1E1E' },
  darkText: { color: '#E0E0E0' },
  bottomSheet: {
    position: 'absolute', bottom: 10, left: 12, right: 12, padding: 18,
    borderRadius: 20, elevation: 10, shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.2, shadowRadius: 10,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  sheetTitle: { fontSize: 18, fontWeight: 'bold' },
  sheetSub: { fontSize: 13, color: '#666', marginTop: 2 },
  closeBtn: { padding: 4 },
  fullnessSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  fullnessLabel: { fontSize: 14, fontWeight: '600', marginRight: 10 },
  fullnessBarBg: { flex: 1, height: 8, backgroundColor: '#E0E0E0', borderRadius: 4, overflow: 'hidden' },
  fullnessBarFill: { height: '100%', borderRadius: 4 },
  fullnessPercent: { fontSize: 16, fontWeight: 'bold', marginLeft: 10, width: 45, textAlign: 'right' },
  updatedText: { fontSize: 12, color: '#888', marginBottom: 12 },
  routeBtn: {
    backgroundColor: '#FF8A65', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', padding: 14, borderRadius: 14,
  },
  routeBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});