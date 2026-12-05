import React from 'react';
import {
  ViroARScene,
  ViroAmbientLight,
  ViroDirectionalLight,
  ViroNode,
  ViroSphere,
  ViroBox,
  Viro3DObject,
  ViroMaterials,
  ViroAnimations,
} from '@reactvision/react-viro';
import DataDrivenDiorama from './dioramas/DataDrivenDiorama';
import { DioramaSpec } from './dioramas/types';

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
    };
  };
}

export default function TraylzARScene(props: TraylzARSceneProps) {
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

  const renderContent = () => {
    // Tier 1: Multi-prop animated story diorama
    if (dioramaSpec) {
      return (
        <DataDrivenDiorama
          spec={dioramaSpec}
          replayNonce={replayNonce}
          isHeld={isHeld}
        />
      );
    }

    // Tier 2: Single historical 3D artifact (.glb)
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

    // Tier 3: Theme-adaptive spatial wayfinder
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

  return (
    <ViroARScene>
      <ViroAmbientLight color="#FFFFFF" intensity={420} />
      <ViroDirectionalLight
        color="#FFFFFF"
        direction={[0.3, -1, -0.5]}
        intensity={900}
      />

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
    </ViroARScene>
  );
}