import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { mapStyles as s } from './ui.styles';
import { colors, font } from '../theme';

/**
 * Mapa gratuito SIN clave: Leaflet + mosaicos de OpenStreetMap (CARTO) dentro de un WebView.
 * Se usa en el APK cuando no hay clave de Google Maps. Al tocar un marcador avisa a la app (onSelect).
 */
function buildHtml(coords, places, selectedId) {
  // Solo números y texto escapado viajan al HTML (los nombres ya vienen limpios de placesService)
  const data = JSON.stringify({
    center: [Number(coords.latitude), Number(coords.longitude)],
    selectedId: selectedId || null,
    places: places.map((p) => ({ id: p.id, name: p.name, lat: Number(p.latitude), lng: Number(p.longitude) })),
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0;background:#EFECE4}</style>
</head><body><div id="map"></div><script>
(function(){
  var post=function(m){ if(window.ReactNativeWebView){ window.ReactNativeWebView.postMessage(m); } };
  if(typeof L==='undefined'){ post('error'); return; }
  var d=${data};
  var map=L.map('map',{zoomControl:true,attributionControl:true}).setView(d.center,14);
  // Mosaicos gratuitos SIN clave. Si el primero falla, se cambia solo al siguiente.
  var providers=[
    {url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',opt:{maxZoom:19,attribution:'Tiles &copy; Esri &middot; OpenStreetMap'}},
    {url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',opt:{maxZoom:19,attribution:'&copy; OpenStreetMap'}},
    {url:'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',opt:{maxZoom:19,subdomains:'abc',attribution:'&copy; OpenStreetMap France'}}
  ];
  var idx=0, layer=null, errors=0, loaded=0;
  function useProvider(i){
    if(layer){ map.removeLayer(layer); }
    errors=0; loaded=0;
    layer=L.tileLayer(providers[i].url,providers[i].opt);
    layer.on('tileload',function(){ loaded++; });
    layer.on('tileerror',function(){
      errors++;
      if(errors>=4 && loaded===0 && idx<providers.length-1){ idx++; useProvider(idx); }
    });
    layer.addTo(map);
  }
  useProvider(0);
  L.circleMarker(d.center,{radius:8,color:'#ffffff',weight:3,fillColor:'#2D6CB4',fillOpacity:1}).addTo(map);
  d.places.forEach(function(p){
    var sel=p.id===d.selectedId;
    var m=L.circleMarker([p.lat,p.lng],{radius:sel?10:7,color:'#ffffff',weight:2,fillColor:sel?'#16513E':'#1F6F54',fillOpacity:1}).addTo(map);
    var label=document.createElement('span'); label.textContent=p.name; m.bindTooltip(label); // texto plano: evita XSS
    m.on('click',function(){ post('select:'+p.id); });
  });
  post('ready');
})();
</script></body></html>`;
}

export default function OsmMap({ coords, places, selectedId, onSelect }) {
  const [status, setStatus] = useState('loading');
  const timer = useRef(null);
  const html = useMemo(() => buildHtml(coords, places, selectedId), [coords, places, selectedId]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onMessage = (e) => {
    const msg = String(e?.nativeEvent?.data || '');
    if (msg === 'ready') setStatus('ready');
    else if (msg === 'error') setStatus('error');
    else if (msg.startsWith('select:')) onSelect(msg.slice(7));
  };

  if (status === 'error') {
    return (
      <View style={[s.wrap, { height: 120, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }]}>
        <Text style={[font.small, { textAlign: 'center', paddingHorizontal: 16 }]}>
          No se pudo cargar el mapa (sin internet). La lista de lugares y las rutas siguen funcionando.
        </Text>
      </View>
    );
  }

  return (
    <View style={s.wrap}>
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://nutritrack.local/' }}
        onMessage={onMessage}
        onLoadStart={() => {
          clearTimeout(timer.current);
          // Si en 15 s no termina de cargar, se muestra el aviso en lugar de quedarse cargando
          timer.current = setTimeout(() => setStatus((st) => (st === 'ready' ? st : 'error')), 15000);
        }}
        onError={() => setStatus('error')}
        onHttpError={() => {}}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        style={s.map}
      />
      {status === 'loading' ? (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}
    </View>
  );
}
