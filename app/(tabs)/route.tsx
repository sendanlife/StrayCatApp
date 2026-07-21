import { useColorScheme } from '@/components/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useFeeders } from '../../context/FeederContext';
import { Feeder } from '../../data/mockData';

const { width, height } = Dimensions.get('window');

const MOCK_USER_LAT = 1.4385;
const MOCK_USER_LNG = 103.7850;

const getMarkerColor = (fullness: number, isAvailable: boolean) => {
  if (!isAvailable) return '#9E9E9E';
  if (fullness < 20) return '#F44336';
  if (fullness < 50) return '#FFC107';
  if (fullness < 80) return '#2196F3';
  return '#4CAF50';
};

// We added 'autoStart' to this function to handle direct routing from the Feeders List
const buildRoutingMapHTML = (feeders: Feeder[], destination: Feeder | null, isDark: boolean, autoStart: boolean) => {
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

  let routeJS = '';
  if (destination) {
    // We establish the functions inside the map so React Native can trigger them silently later
    routeJS += `
      var destIcon = L.divIcon({
        className: 'custom-marker',
        html: '<div style="background:#FF8A65;width:34px;height:34px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px rgba(0,0,0,0.6);font-size:16px;">📍</div>',
        iconSize: [34, 34], iconAnchor: [17, 17]
      });
      L.marker([${destination.latitude}, ${destination.longitude}], {icon: destIcon}).addTo(map);

      window.routePolyline = L.polyline(
        [ [${MOCK_USER_LAT}, ${MOCK_USER_LNG}], [${destination.latitude}, ${destination.longitude}] ], 
        {color: '#FF8A65', weight: 5, dashArray: '10, 10'}
      );

      window.startNav = function() {
        window.routePolyline.addTo(map);
        map.fitBounds(window.routePolyline.getBounds(), { padding: [50, 50] });
      };

      window.stopNav = function() {
        window.routePolyline.remove();
        map.setView([${destination.latitude}, ${destination.longitude}], 15);
      };

      // If opening directly from the Feeders list, start immediately. Otherwise, just look at the pin.
      ${autoStart ? 'window.startNav();' : `map.setView([${destination.latitude}, ${destination.longitude}], 15);`}
    `;
  }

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
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      center: [${MOCK_USER_LAT}, ${MOCK_USER_LNG}],
      zoom: 14,
      zoomControl: false,
      attributionControl: false
    });
    L.tileLayer('${tileUrl}', { maxZoom: 19 }).addTo(map);

    var userIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background:#2979FF;width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 0 10px rgba(0,0,0,0.5);"></div>',
      iconSize: [24, 24], iconAnchor: [12, 12]
    });
    L.marker([${MOCK_USER_LAT}, ${MOCK_USER_LNG}], {icon: userIcon}).addTo(map);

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
  const params = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  
  const { feeders } = useFeeders();
  const webviewRef = useRef<WebView>(null);
  
  const [selectedFeederId, setSelectedFeederId] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const autoStartParam = params.autoStart === 'true';

  useEffect(() => {
    if (params.destinationId) {
      const targetFeeder = feeders.find(f => f.name === params.destinationId);
      if (targetFeeder) {
        setSelectedFeederId(targetFeeder.id);
        setIsNavigating(autoStartParam);
      }
    }
  }, [params.destinationId, autoStartParam, feeders]);

  const initialFeeders = useRef(feeders).current;

  // Notice that 'isNavigating' is completely removed from the dependencies here!
  const html = React.useMemo(() => {
    const targetFeeder = initialFeeders.find(f => f.id === selectedFeederId) || null;
    return buildRoutingMapHTML(initialFeeders, targetFeeder, isDark, autoStartParam);
  }, [selectedFeederId, isDark, autoStartParam]);

  const selectedFeeder = feeders.find(f => f.id === selectedFeederId) || null;

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'select') {
        setSelectedFeederId(data.id);
        setIsNavigating(false); 
      } else if (data.type === 'deselect') {
        setSelectedFeederId(null);
        setIsNavigating(false);
      }
    } catch (e) {}
  }, []);

  const handleClose = () => {
    setSelectedFeederId(null);
    setIsNavigating(false);
    router.setParams({ mapId: '', destinationId: '', autoStart: '' });
  };

  const handleResetMap = () => {
    handleClose(); 
    webviewRef.current?.injectJavaScript(`
      map.flyTo([${MOCK_USER_LAT}, ${MOCK_USER_LNG}], 14, { duration: 1 }); 
      true;
    `);
  };

  // --- NEW: Seamlessly inject Javascript instead of reloading the HTML! ---
  const handleStartNav = () => {
    setIsNavigating(true);
    webviewRef.current?.injectJavaScript(`
      if (window.startNav) window.startNav();
      true;
    `);
  };

  const handleStopNav = () => {
    setIsNavigating(false);
    webviewRef.current?.injectJavaScript(`
      if (window.stopNav) window.stopNav();
      true;
    `);
  };

  return (
    <View style={[styles.container, isDark ? { backgroundColor: '#121212' } : { backgroundColor: '#f5f5f5' }]}>
      
      {/* Notice we removed 'isNavigating' from the key to prevent the flicker! */}
      <WebView
        key={`map-${selectedFeederId || 'default'}`}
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

      <View style={[styles.panel, isDark ? styles.darkCard : styles.lightCard]}>
        {selectedFeeder ? (
          <>
            <View style={styles.panelHeader}>
              <Ionicons name="navigate-circle" size={28} color="#FF8A65" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={[styles.panelTitle, isDark && styles.darkText]}>{selectedFeeder.name}</Text>
                <Text style={[styles.panelSub, isDark && { color: '#aaa' }]}>
                   Est. 2 mins walk
                </Text>
              </View>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close-circle" size={26} color={isDark ? '#aaa' : '#999'} />
              </TouchableOpacity>
            </View>

            {isNavigating ? (
              <TouchableOpacity 
                style={[styles.startBtn, { backgroundColor: '#F44336' }]} 
                onPress={handleStopNav}
              >
                <Ionicons name="close" size={22} color="white" />
                <Text style={styles.startBtnText}>Stop Navigation</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={styles.startBtn} 
                onPress={handleStartNav}
              >
                <Ionicons name="navigate" size={22} color="white" />
                <Text style={styles.startBtnText}>Start Live Navigation</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="map-outline" size={36} color={isDark ? '#555' : '#bbb'} />
            <Text style={[styles.emptyTitle, isDark && styles.darkText]}>Select a Destination</Text>
            <Text style={[styles.emptySub, isDark && { color: '#888' }]}>
              Tap any feeder pin on the map to generate a walking route.
            </Text>
          </View>
        )}
      </View>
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
  panel: {
    position: 'absolute', bottom: 10, left: 12, right: 12, padding: 18,
    borderRadius: 20, elevation: 10, shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.2, shadowRadius: 10,
  },
  lightCard: { backgroundColor: 'white' },
  darkCard: { backgroundColor: '#1E1E1E' },
  darkText: { color: '#E0E0E0' },
  panelHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  panelTitle: { fontSize: 17, fontWeight: 'bold' },
  panelSub: { fontSize: 13, color: '#666', marginTop: 2 },
  startBtn: {
    backgroundColor: '#FF8A65', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', padding: 14, borderRadius: 14,
  },
  startBtnText: { color: 'white', fontSize: 17, fontWeight: 'bold', marginLeft: 8 },
  emptyState: { alignItems: 'center', paddingVertical: 16 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 8 },
  emptySub: { fontSize: 14, color: '#999', marginTop: 4, textAlign: 'center' },
});