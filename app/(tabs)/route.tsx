import React, { useState, useRef, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { useFeeders } from '../../context/FeederContext';
import { Feeder } from '../../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/components/useColorScheme';

const getMarkerColor = (fullness: number, isAvailable: boolean) => {
  if (!isAvailable) return '#9E9E9E';
  if (fullness < 20) return '#F44336';
  if (fullness < 50) return '#FFC107';
  if (fullness < 80) return '#2196F3';
  return '#4CAF50';
};

const MOCK_USER = { latitude: 1.3450, longitude: 103.8250 };

const buildRouteHTML = (feeders: Feeder[], selectedId: string | null, isDark: boolean) => {
  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const selected = feeders.find(f => f.id === selectedId);

  const feedersJS = feeders
    .filter(f => f.isAvailable)
    .map(f => {
      const color = getMarkerColor(f.fullness, f.isAvailable);
      const isSelected = f.id === selectedId;
      const size = isSelected ? 34 : 24;
      const border = isSelected ? '3px solid #FF8A65' : '2px solid white';
      return `
        (function(){
          var icon = L.divIcon({
            className: 'custom-marker',
            html: '<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;border:${border};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.4);font-size:${isSelected ? 14 : 10}px;color:white;transition:all 0.2s;">🐾</div>',
            iconSize: [${size}, ${size}],
            iconAnchor: [${size/2}, ${size/2}]
          });
          L.marker([${f.latitude}, ${f.longitude}], {icon: icon})
            .on('click', function(){ window.ReactNativeWebView.postMessage(JSON.stringify({type:'select', id:'${f.id}'})); })
            .addTo(map);
        })();
      `;
    }).join('\n');

  // Build a mock curved route using intermediate waypoints
  let routeJS = '';
  if (selected) {
    const startLat = MOCK_USER.latitude;
    const startLng = MOCK_USER.longitude;
    const endLat = selected.latitude;
    const endLng = selected.longitude;
    // Generate waypoints for a more realistic looking route
    const numPoints = 8;
    const points: string[] = [`[${startLat}, ${startLng}]`];
    for (let i = 1; i < numPoints; i++) {
      const t = i / numPoints;
      const lat = startLat + (endLat - startLat) * t + (Math.random() - 0.5) * 0.005;
      const lng = startLng + (endLng - startLng) * t + (Math.random() - 0.5) * 0.005;
      points.push(`[${lat}, ${lng}]`);
    }
    points.push(`[${endLat}, ${endLng}]`);

    routeJS = `
      L.polyline([${points.join(',')}], {
        color: '#FF8A65',
        weight: 5,
        opacity: 0.85,
        dashArray: '12 8',
        lineJoin: 'round',
        lineCap: 'round'
      }).addTo(map);
    `;
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; }
    .custom-marker { background: transparent !important; border: none !important; }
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

    // User location marker
    var userIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background:#2979FF;width:32px;height:32px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px rgba(41,121,255,0.6);font-size:16px;">📍</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
    L.marker([${MOCK_USER.latitude}, ${MOCK_USER.longitude}], {icon: userIcon}).addTo(map);

    // Feeder markers
    ${feedersJS}

    // Route polyline
    ${routeJS}

    map.on('click', function() {
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'deselect'}));
    });
  </script>
</body>
</html>
  `;
};

export default function RouteScreen() {
  const { feeders } = useFeeders();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const selectedFeeder = feeders.find(f => f.id === selectedId) || null;

  // Estimate mock distance
  const getMockDistance = (feeder: Feeder) => {
    const dLat = feeder.latitude - MOCK_USER.latitude;
    const dLng = feeder.longitude - MOCK_USER.longitude;
    const km = Math.sqrt(dLat * dLat + dLng * dLng) * 111;
    return km.toFixed(1);
  };

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'select') {
        setSelectedId(data.id);
      } else if (data.type === 'deselect') {
        setSelectedId(null);
      }
    } catch (e) {}
  }, []);

  const html = buildRouteHTML(feeders, selectedId, isDark);

  return (
    <View style={styles.container}>
      <WebView
        key={selectedId || 'none'} // Force re-render on selection change to redraw polyline
        style={styles.map}
        originWhitelist={['*']}
        source={{ html }}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scrollEnabled={false}
      />

      {/* Bottom Panel */}
      <View style={[styles.panel, isDark ? styles.darkCard : styles.lightCard]}>
        {selectedFeeder ? (
          <>
            <View style={styles.panelHeader}>
              <Ionicons name="navigate-circle" size={28} color="#FF8A65" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={[styles.panelTitle, isDark && styles.darkText]}>{selectedFeeder.name}</Text>
                <Text style={[styles.panelSub, isDark && { color: '#aaa' }]}>
                  ~{getMockDistance(selectedFeeder)} km · Est. {Math.max(5, Math.round(parseFloat(getMockDistance(selectedFeeder)) * 12))} mins walk
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedId(null)}>
                <Ionicons name="close-circle" size={26} color={isDark ? '#aaa' : '#999'} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.startBtn} onPress={() => alert('Starting navigation...')}>
              <Ionicons name="navigate" size={22} color="white" />
              <Text style={styles.startBtnText}>Start Navigation</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="map-outline" size={36} color={isDark ? '#555' : '#bbb'} />
            <Text style={[styles.emptyTitle, isDark && styles.darkText]}>Select a Destination</Text>
            <Text style={[styles.emptySub, isDark && { color: '#888' }]}>
              Tap any feeder on the map to find the route there.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  panel: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    padding: 18,
    borderRadius: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  lightCard: {
    backgroundColor: 'white',
  },
  darkCard: {
    backgroundColor: '#1E1E1E',
  },
  darkText: {
    color: '#E0E0E0',
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  panelTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  panelSub: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  startBtn: {
    backgroundColor: '#FF8A65',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 14,
  },
  startBtnText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  emptySub: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
});
