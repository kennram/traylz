import React, { useState, useEffect } from 'react';
import {
  ViroARScene,
  ViroARTrackingTargets,
  ViroARImageMarker,
  ViroVideo,
  ViroAmbientLight,
  ViroDirectionalLight,
  ViroNode,
  ViroSphere,
  ViroBox,
  Viro3DObject,
  ViroText,
  ViroMaterials,
  ViroAnimations,
} from '@reactvision/react-viro';
import DataDrivenDiorama from './dioramas/DataDrivenDiorama';
import { DioramaSpec } from './dioramas/types';

// Register the Rory Gallagher Corner plaque target (physicalWidth in meters)
ViroARTrackingTargets.createTargets({
  roryPlaque: {
    source: require('@/assets/markers/rory-gallagher-plaque.jpg'),
    orientation: 'Up',
    physicalWidth: 0.45,
  },
});

ViroMaterials.createMaterials({
  cyanCore: {
    diffuseColor: '#38E8E1',
    shininess: 3.0,
    lightingModel: 'Blinn',
  },
  cyanFrame: {
    diffuseColor: '#14B8A6',
    shininess: 2.0,
    lightingModel: 'Blinn',
  },
  wispAmber: {
    diffuseColor: '#FDE68A',
    shininess: 3.0,
    lightingModel: 'Blinn',
  },
  goldGem: {
    diffuseColor: '#FBBF24',
    shininess: 3.5,
    lightingModel: 'Blinn',
  },
  cobbleStage: {
    diffuseColor: '#1E222B',
    shininess: 0.8,
    lightingModel: 'Blinn',
  },
  stageRim: {
    diffuseColor: '#38E8E1',
    shininess: 2.5,
    lightingModel: 'Blinn',
  },
  // Retro 1970s stage cabinet materials
  retroWalnut: {
    diffuseColor: '#3B2314',
    shininess: 1.4,
    lightingModel: 'Blinn',
  },
  retroBrass: {
    diffuseColor: '#D97706',
    shininess: 4.0,
    lightingModel: 'Blinn',
  },
  retroCreamGrill: {
    diffuseColor: '#1C1917',
    shininess: 0.6,
    lightingModel: 'Blinn',
  },
});

ViroAnimations.registerAnimations({
  beaconFloatUp: {
    properties: { positionY: '+=0.08' },
    duration: 2200,
    easing: 'EaseInEaseOut',
  },
  beaconFloatDown: {
    properties: { positionY: '-=0.08' },
    duration: 2200,
    easing: 'EaseInEaseOut',
  },
  beaconHover: [['beaconFloatUp', 'beaconFloatDown']],
  diamondSpin: {
    properties: { rotateY: '+=360' },
    duration: 6000,
  },
  wispOrbit: {
    properties: { rotateY: '+=360', rotateZ: '+=180' },
    duration: 5200,
  },
  fairySwirl: {
    properties: { rotateY: '-=360' },
    duration: 7500,
  },
  gemSpin: {
    properties: { rotateY: '+=360' },
    duration: 4200,
  },
});

export interface TraylzARSceneProps {
  arSceneNavigator?: {
    viroAppProps?: {
      wayfinderTheme?: string;
      dioramaSpec?: DioramaSpec | null;
      replayNonce?: number;
      tier3dGlb?: string | number | null;
      rotationX?: number;
      rotationY?: number;
      scaleMultiplier?: number;
      isHeld?: boolean;
      isHiddenGem?: boolean;
      gemCollected?: boolean;
      onCollectGem?: () => void;
      plaqueVideoOpen?: boolean;
      onPlaqueFound?: () => void;
      onClosePlaqueVideo?: () => void;
    };
  };
}

export default function TraylzARScene(props: TraylzARSceneProps) {
  const [localPlaqueFound, setLocalPlaqueFound] = useState(false);
  const [camPos, setCamPos] = useState<[number, number, number]>([0, 0, 0]);
  const [camRot, setCamRot] = useState<[number, number, number]>([0, 0, 0]);

  const appProps = props.arSceneNavigator?.viroAppProps || {};
  const wayfinderTheme = appProps.wayfinderTheme || 'sleek_beacon';
  const dioramaSpec = appProps.dioramaSpec || null;
  const replayNonce = appProps.replayNonce ?? 0;
  const tier3dGlb = appProps.tier3dGlb || null;
  const rotationX = appProps.rotationX ?? 0;
  const rotationY = appProps.rotationY ?? 0;
  const scaleMultiplier = appProps.scaleMultiplier ?? 1;
  const isHeld = appProps.isHeld ?? false;
  const isHiddenGem = appProps.isHiddenGem ?? false;
  const gemCollected = appProps.gemCollected ?? false;

  // Use parent state if provided so the HUD button can close the video cleanly
  const isVideoVisible =
    typeof appProps.plaqueVideoOpen === 'boolean'
      ? appProps.plaqueVideoOpen
      : localPlaqueFound;

  useEffect(() => {
    if (appProps.plaqueVideoOpen === false) {
      setLocalPlaqueFound(false);
    }
  }, [appProps.plaqueVideoOpen]);

  const handleMarkerFound = () => {
    setLocalPlaqueFound(true);
    appProps.onPlaqueFound?.();
  };

  const handleCloseVideo = () => {
    setLocalPlaqueFound(false);
    appProps.onClosePlaqueVideo?.();
  };

  const renderContent = () => {
    if (dioramaSpec) {
      return (
        <DataDrivenDiorama
          spec={dioramaSpec}
          replayNonce={replayNonce}
          isHeld={isHeld}
        />
      );
    }

    if (tier3dGlb) {
      const sourceObj =
        typeof tier3dGlb === 'string' ? { uri: tier3dGlb } : tier3dGlb;
      return (
        <Viro3DObject
          source={sourceObj}
          type="GLB"
          scale={[0.95, 0.95, 0.95]}
          position={[0, -0.22, 0]}
        />
      );
    }

    if (wayfinderTheme === 'folklore_wisp') {
      return (
        <ViroNode animation={{ name: 'wispOrbit', run: !isHeld, loop: true }}>
          <ViroSphere radius={0.075} materials={['wispAmber']} heightSegmentCount={24} widthSegmentCount={24} />
          <ViroSphere radius={0.036} position={[0.17, 0.08, 0.05]} materials={['cyanCore']} heightSegmentCount={18} widthSegmentCount={18} />
          <ViroSphere radius={0.028} position={[-0.16, -0.07, -0.06]} materials={['wispAmber']} heightSegmentCount={16} widthSegmentCount={16} />
          <ViroSphere radius={0.024} position={[0.04, -0.14, 0.14]} materials={['cyanCore']} heightSegmentCount={16} widthSegmentCount={16} />
        </ViroNode>
      );
    }

    if (wayfinderTheme === 'fairy_dust') {
      const motes: { pos: [number, number, number]; r: number; mat: string }[] = [
        { pos: [0, 0, 0], r: 0.07, mat: 'cyanCore' },
        { pos: [0.18, 0.12, 0.04], r: 0.024, mat: 'wispAmber' },
        { pos: [-0.19, 0.09, -0.05], r: 0.022, mat: 'cyanCore' },
        { pos: [0.14, -0.13, -0.08], r: 0.026, mat: 'cyanCore' },
        { pos: [-0.12, -0.11, 0.11], r: 0.02, mat: 'wispAmber' },
        { pos: [0.02, 0.19, -0.09], r: 0.018, mat: 'wispAmber' },
        { pos: [-0.05, -0.18, -0.03], r: 0.022, mat: 'cyanCore' },
      ];
      return (
        <ViroNode animation={{ name: 'fairySwirl', run: !isHeld, loop: true }}>
          {motes.map((m, idx) => (
            <ViroSphere
              key={idx}
              position={m.pos}
              radius={m.r}
              materials={[m.mat]}
              heightSegmentCount={16}
              widthSegmentCount={16}
            />
          ))}
        </ViroNode>
      );
    }

    return (
      <>
        <ViroSphere radius={0.085} materials={['cyanCore']} heightSegmentCount={28} widthSegmentCount={28} />
        <ViroNode rotation={[45, 0, 45]} animation={{ name: 'diamondSpin', run: !isHeld, loop: true }}>
          <ViroBox width={0.21} height={0.21} length={0.21} opacity={0.32} materials={['cyanFrame']} />
        </ViroNode>
      </>
    );
  };

  // Sized to fit comfortably inside portrait iPhone viewport with side margins
  const vidW = 0.78;
  const vidH = 0.44;

  return (
    <ViroARScene
      onCameraTransformUpdate={(transform) => {
        if (isVideoVisible) {
          setCamPos(transform.position);
          setCamRot(transform.rotation);
        }
      }}
    >
      <ViroAmbientLight color="#FFFFFF" intensity={450} />
      <ViroDirectionalLight
        color="#FFFBEB"
        direction={[0.3, -1, -0.5]}
        intensity={950}
      />

      {/* Trigger-only marker: locks video to screen once plaque is detected */}
      <ViroARImageMarker
        target="roryPlaque"
        onAnchorFound={handleMarkerFound}
      />

      {/* Screen-locked 1970s Retro Cabinet Video Frame */}
      {isVideoVisible && (
        <ViroNode position={camPos} rotation={camRot}>
          <ViroNode position={[0, 0.16, -1.45]} onClick={handleCloseVideo}>
            {/* Outer Walnut Wood Cabinet Backing */}
            <ViroBox
              position={[0, -0.025, -0.035]}
              width={vidW + 0.11}
              height={vidH + 0.17}
              length={0.035}
              materials={['retroWalnut']}
            />

            {/* Dark Speaker-Cloth Inner Recess */}
            <ViroBox
              position={[0, -0.025, -0.015]}
              width={vidW + 0.045}
              height={vidH + 0.105}
              length={0.02}
              materials={['retroCreamGrill']}
            />

            {/* Brushed Brass Bezel Rails (Top, Bottom, Left, Right) */}
            <ViroBox
              position={[0, vidH / 2 + 0.014, 0.005]}
              width={vidW + 0.042}
              height={0.018}
              length={0.022}
              materials={['retroBrass']}
            />
            <ViroBox
              position={[0, -vidH / 2 - 0.014, 0.005]}
              width={vidW + 0.042}
              height={0.018}
              length={0.022}
              materials={['retroBrass']}
            />
            <ViroBox
              position={[-vidW / 2 - 0.014, 0, 0.005]}
              width={0.018}
              height={vidH + 0.046}
              length={0.022}
              materials={['retroBrass']}
            />
            <ViroBox
              position={[vidW / 2 + 0.014, 0, 0.005]}
              width={0.018}
              height={vidH + 0.046}
              length={0.022}
              materials={['retroBrass']}
            />

            {/* Corner Brass Studs */}
            {[
              [-vidW / 2 - 0.036, vidH / 2 + 0.036],
              [vidW / 2 + 0.036, vidH / 2 + 0.036],
              [-vidW / 2 - 0.036, -vidH / 2 - 0.068],
              [vidW / 2 + 0.036, -vidH / 2 - 0.068],
            ].map(([cx, cy], idx) => (
              <ViroSphere
                key={idx}
                position={[cx, cy, 0.012]}
                radius={0.01}
                materials={['retroBrass']}
                heightSegmentCount={12}
                widthSegmentCount={12}
              />
            ))}

            {/* 16:9 Video Screen */}
            <ViroVideo
              source={require('@/assets/videos/rory-gallagher-corner.mp4')}
              loop={true}
              paused={false}
              volume={1.0}
              width={vidW}
              height={vidH}
              position={[0, 0, 0.008]}
            />

            {/* Single-Line Retro Marquee Nameplate (strictly below brass bezel) */}
            <ViroText
              text="RORY GALLAGHER CORNER • 1948–1995"
              width={4.6}
              height={0.4}
              maxLines={1}
              scale={[0.15, 0.15, 0.15]}
              position={[0, -vidH / 2 - 0.056, 0.018]}
              style={{
                fontFamily: 'Arial',
                fontSize: 20,
                fontWeight: 'bold',
                color: '#FBBF24',
                textAlignVertical: 'center',
                textAlign: 'center',
              }}
            />
          </ViroNode>
        </ViroNode>
      )}

      {/* Default floating stop diorama / spatial beacon */}
      {!isVideoVisible && (
        <ViroNode
          position={[0, 0.12, isHeld ? -1.45 : -1.75]}
          scale={[scaleMultiplier, scaleMultiplier, scaleMultiplier]}
        >
          <ViroNode
            rotation={[rotationX, rotationY, 0]}
            animation={{
              name: 'beaconHover',
              run: !isHeld && !dioramaSpec,
              loop: true,
            }}
          >
            {renderContent()}
          </ViroNode>

          {isHiddenGem && !gemCollected && (
            <ViroNode
              position={[0.62, -0.05, 0.15]}
              animation={{ name: 'gemSpin', run: true, loop: true }}
              onClick={() => {
                if (appProps.onCollectGem) {
                  appProps.onCollectGem();
                }
              }}
            >
              <ViroSphere radius={0.095} materials={['goldGem']} heightSegmentCount={24} widthSegmentCount={24} />
            </ViroNode>
          )}
        </ViroNode>
      )}
    </ViroARScene>
  );
}