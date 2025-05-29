import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as Cesium from 'cesium';
import { MapLegend } from './MapLegend';
import StatsPanel from './StatsPanel';
import styles from './CesiumMap.module.css';

export const CesiumMap: React.FC = () => {
  const viewerRef = useRef<HTMLDivElement>(null);
  const [selectedEntity, setSelectedEntity] = useState<Cesium.Entity | null>(null);
  const [dataSource, setDataSource] = useState<Cesium.GeoJsonDataSource | null>(null);
  const [viewer, setViewer] = useState<Cesium.Viewer | null>(null);
  const [entities, setEntities] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'filters'>('stats');

  useEffect(() => {
    // Ensure the container is mounted and has dimensions
    if (!viewerRef.current?.offsetHeight) return;

    (window as any).CESIUM_BASE_URL = 'https://cesium.com/downloads/cesiumjs/releases/1.114/Build/Cesium';
    
    // Initialize the Cesium ion access token
    Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI0ZWU0ZjQ0MS1hNTA1LTRhY2UtOThmOC0wNTJjOGYzMWQ0MTgiLCJpZCI6MzA2NzQxLCJpYXQiOjE3NDgzNTExNTN9.1SP3KHwoI81MFCn77eXBqheoF7XwKQcWuvp_V-ZZvpI';
    
    const viewerInstance = new Cesium.Viewer(viewerRef.current, {
      baseLayerPicker: false,
      animation: false,
      timeline: false,
      shouldAnimate: true,
      navigationHelpButton: true,
      sceneModePicker: true,
      geocoder: false,
      navigationInstructionsInitiallyVisible: false,
    });
    setViewer(viewerInstance);

    // Set terrain provider after creation to handle the Promise properly
    Cesium.createWorldTerrainAsync().then(terrain => {
      viewerInstance.terrainProvider = terrain;
    });

    viewerInstance.scene.globe.depthTestAgainstTerrain = true;

    // Ajouter le gestionnaire d'événements de clic
    viewerInstance.screenSpaceEventHandler.setInputAction((movement: any) => {
      const pickedObject = viewerInstance.scene.pick(movement.position);
      if (pickedObject && pickedObject.id) {
        setSelectedEntity(pickedObject.id);
      } else {
        setSelectedEntity(null);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    Cesium.GeoJsonDataSource.load('/data/dpe_points.geojson').then((ds) => {
      viewerInstance.dataSources.add(ds);
      setDataSource(ds);
      const entities = ds.entities.values;
      
      // Stocker les entités pour les statistiques
      const entitiesData = Array.from(entities).map(entity => ({
        dpe: entity.properties?.dpe?.getValue() || 'G',
        surface: parseFloat(entity.properties?.surface?.getValue()) || 0,
        annee: parseInt(entity.properties?.annee?.getValue()) || 0
      }));
      setEntities(entitiesData);

      for (const entity of entities) {
        const dpe = entity.properties?.dpe?.getValue() || 'G';
        // Configuration du point
        entity.billboard = undefined; // Supprime l'icône par défaut
        entity.point = new Cesium.PointGraphics({
          pixelSize: 12,
          color: getColorForDPE(dpe),
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND,
          disableDepthTestDistance: Number.POSITIVE_INFINITY, // Toujours visible
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 5.0e6) // Visible jusqu'à 5000km
        });
      }

      // Configuration supplémentaire du clustering
      ds.clustering.enabled = true;
      ds.clustering.pixelRange = 50;
      ds.clustering.minimumClusterSize = 3;
      
      // Personnalisation de l'apparence des clusters
      ds.clustering.clusterEvent.addEventListener((clusteredEntities, cluster) => {
        cluster.label.show = true;
        cluster.label.text = clusteredEntities.length.toString();
        cluster.label.horizontalOrigin = Cesium.HorizontalOrigin.CENTER;
        cluster.label.verticalOrigin = Cesium.VerticalOrigin.CENTER;
        cluster.label.fillColor = Cesium.Color.WHITE;
        cluster.label.outlineColor = Cesium.Color.BLACK;
        cluster.label.outlineWidth = 2;
        cluster.label.style = Cesium.LabelStyle.FILL_AND_OUTLINE;
        cluster.label.font = '14px sans-serif';
        cluster.label.disableDepthTestDistance = Number.POSITIVE_INFINITY;

        // Point du cluster
        cluster.point.show = true;
        cluster.point.color = Cesium.Color.ROYALBLUE;
        cluster.point.pixelSize = Math.min(clusteredEntities.length * 3, 32);
        cluster.point.outlineColor = Cesium.Color.WHITE;
        cluster.point.outlineWidth = 2;
        cluster.point.disableDepthTestDistance = Number.POSITIVE_INFINITY;
      });

      // Zoom sur la France métropolitaine
      viewerInstance.camera.flyTo({
        destination: Cesium.Rectangle.fromDegrees(-5, 41, 10, 51)
      });
    });

    return () => viewerInstance.destroy();
  }, []);

  // Utilise useCallback pour garantir la bonne référence à dataSource et viewer
  const handleFilterChange = useCallback((selectedDPE: string[]) => {
    if (!dataSource) return;
    const entities = dataSource.entities.values;
    for (const entity of entities) {
      const dpe = entity.properties?.dpe?.getValue();
      entity.show = selectedDPE.includes(dpe);
    }
    // Forcer le rafraîchissement de la scène
    if (viewer) {
      viewer.scene.requestRender();
    }
  }, [dataSource, viewer]);

  const handleSearch = async (address: string) => {
    const response = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${address}&limit=1`);
    const data = await response.json();
    if (data.features?.length > 0) {
      const [lon, lat] = data.features[0].geometry.coordinates;
      viewer?.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon, lat, 1000)
      });
    }
  };

  // Style des points selon le zoom
  const updatePointSize = (viewer: Cesium.Viewer) => {
    const height = viewer.camera.positionCartographic.height;
    const entities = dataSource?.entities.values;
    if (!entities) return;
    
    for (const entity of entities) {
      if (entity.point) {
        entity.point.pixelSize = new Cesium.CallbackProperty(() => {
          return Math.max(8, Math.min(16, 16 * (1000000 / height)));
        }, false);
      }
    }
  };

  const convertToCSV = (data: any[]) => {
    if (!data?.length) return '';
    
    // Obtenir les en-têtes
    const headers = Object.keys(data[0]);
    
    // Créer la ligne d'en-tête
    const headerRow = headers.join(',');
    
    // Créer les lignes de données
    const rows = data.map(obj => 
      headers.map(header => {
        const value = obj[header];
        // Gérer les valeurs qui pourraient contenir des virgules
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value;
      }).join(',')
    );
    
    // Combiner en-tête et lignes
    return [headerRow, ...rows].join('\n');
  };

  const exportData = () => {
    if (!dataSource) return;
    
    const data = Array.from(dataSource.entities.values).map(entity => ({
      adresse: entity.properties?.adresse?.getValue(),
      dpe: entity.properties?.dpe?.getValue(),
      surface: entity.properties?.surface?.getValue(),
      annee: entity.properties?.annee?.getValue(),
      conso: entity.properties?.conso?.getValue(),
      emission: entity.properties?.emission?.getValue()
    }));
    
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dpe_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full h-screen">
      {/* Carte Cesium */}
      <div 
        ref={viewerRef} 
        className={`w-full h-full ${styles.viewer}`}
      />

      {/* Panneau latéral droit fixe */}
      <div className="absolute top-0 right-0 h-full w-96 bg-white shadow-lg flex flex-col">
        {/* En-tête avec onglets */}
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex-1 py-3 px-4 text-center font-semibold transition-colors
                ${activeTab === 'stats' 
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:bg-gray-50'}`}
            >
              Statistiques
            </button>
            <button
              onClick={() => setActiveTab('filters')}
              className={`flex-1 py-3 px-4 text-center font-semibold transition-colors
                ${activeTab === 'filters' 
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:bg-gray-50'}`}
            >
              Filtres
            </button>
          </div>
        </div>

        {/* Contenu des onglets */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'stats' ? (
            <StatsPanel data={entities} />
          ) : (
            <MapLegend onFilterChange={handleFilterChange} />
          )}
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="absolute left-4 top-4 z-10">
        <input 
          type="text" 
          placeholder="Rechercher une adresse..."
          className="p-2 rounded-lg border shadow-lg w-64 bg-white/90 backdrop-blur-sm"
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* Info panel pour l'entité sélectionnée */}
      {selectedEntity && (
        <div className="absolute top-16 left-4 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg z-10 max-w-md">
          <h4 className="font-bold">{selectedEntity.properties?.adresse?.getValue()}</h4>
          <p>DPE: {selectedEntity.properties?.dpe?.getValue()}</p>
          <p>GES: {selectedEntity.properties?.ges?.getValue()}</p>
          <p>Surface: {selectedEntity.properties?.surface?.getValue()}m²</p>
          <p>Année: {selectedEntity.properties?.annee?.getValue()}</p>
          <p>Consommation: {selectedEntity.properties?.conso?.getValue()} kWhEP/m²/an</p>
          <p>Émissions: {selectedEntity.properties?.emission?.getValue()} kgCO₂/m²/an</p>
        </div>
      )}
    </div>
  );
};

const getColorForDPE = (dpe: string) => {
  switch (dpe) {
    case 'A': return Cesium.Color.GREEN.withAlpha(0.8);
    case 'B': return Cesium.Color.YELLOW.withAlpha(0.8);
    case 'C': return Cesium.Color.ORANGE.withAlpha(0.8);
    case 'D': return Cesium.Color.RED.withAlpha(0.8);
    case 'E': return Cesium.Color.MAROON.withAlpha(0.8);
    case 'F': return Cesium.Color.PURPLE.withAlpha(0.8);
    case 'G': return Cesium.Color.GRAY.withAlpha(0.8);
    default: return Cesium.Color.WHITE.withAlpha(0.8);
  }
};
