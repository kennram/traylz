import React, { useEffect, useState, useMemo } from 'react';
import {
  ViroNode,
  ViroBox,
  ViroSphere,
  Viro3DObject,
  ViroAnimations,
} from '@reactvision/react-viro';
import { DioramaSpec } from './types';

interface DataDrivenDioramaProps {
  spec: DioramaSpec;
  replayNonce: number;
  isHeld: boolean;
}

export default function DataDrivenDiorama({
  spec,
  replayNonce,
  isHeld,
}: DataDrivenDioramaProps) {
  const [triggered, setTriggered] = useState(false);

  // Dynamically register keyframe animations for each animated prop in the spec
  const animMap = useMemo(() => {
    const map: Record<string, string> = {};
    const registrations: Record<string, any> = {};

    spec.props.forEach((prop) => {
      if (!prop.endPos && !prop.endRot) return;

      const animName = `diorama_${spec.id}_${prop.id}`;
      const properties: Record<string, number> = {};

      if (prop.endPos) {
        properties.positionX = prop.endPos[0];
        properties.positionY = prop.endPos[1];
        properties.positionZ = prop.endPos[2];
      }
      if (prop.endRot) {
        properties.rotateX = prop.endRot[0];
        properties.rotateY = prop.endRot[1];
        properties.rotateZ = prop.endRot[2];
      }

      registrations[animName] = {
        properties,
        duration: prop.durationMs ?? 1000,
        easing: prop.easing ?? 'EaseOut',
      };
      map[prop.id] = animName;
    });

    if (Object.keys(registrations).length > 0) {
      ViroAnimations.registerAnimations(registrations);
    }

    return map;
  }, [spec]);

  useEffect(() => {
    setTriggered(false);
    const delay = spec.triggerDelayMs ?? 350;
    const timer = setTimeout(() => setTriggered(true), delay);
    return () => clearTimeout(timer);
  }, [spec, replayNonce]);

  return (
    <ViroNode key={`${spec.id}-${replayNonce}`} position={[0, 0.08, 0]}>
      {spec.showStageBase && (
        <>
          <ViroBox
            position={[0.08, -0.36, 0.05]}
            width={1.15}
            height={0.02}
            length={0.95}
            opacity={0.78}
            materials={['cobbleStage']}
          />
          <ViroBox
            position={[0.08, -0.372, 0.05]}
            width={1.18}
            height={0.008}
            length={0.98}
            opacity={0.45}
            materials={['stageRim']}
          />
        </>
      )}

      {spec.props.map((prop) => {
        const sourceObj =
          typeof prop.model === 'string' ? { uri: prop.model } : prop.model;
        const animName = animMap[prop.id];

        return (
          <ViroNode
            key={prop.id}
            position={prop.startPos}
            rotation={prop.startRot ?? [0, 0, 0]}
            animation={
              animName
                ? { name: animName, run: triggered, loop: false }
                : undefined
            }
          >
            <Viro3DObject
              source={sourceObj}
              type="GLB"
              scale={[prop.scale, prop.scale, prop.scale]}
            />

            {prop.orbitWisps && (
              <ViroNode
                position={[0, 0.24, 0]}
                animation={{ name: 'wispOrbit', run: !isHeld, loop: true }}
              >
                <ViroSphere
                  radius={0.022}
                  position={[0.14, 0.05, 0.04]}
                  materials={['cyanCore']}
                />
                <ViroSphere
                  radius={0.018}
                  position={[-0.13, 0.03, -0.05]}
                  materials={['wispAmber']}
                />
              </ViroNode>
            )}
          </ViroNode>
        );
      })}
    </ViroNode>
  );
}