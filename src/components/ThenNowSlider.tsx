import React, { useRef, useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MediaSource, resolveImageSource } from '@/src/core/graph/types';

export interface ThenNowSliderProps {
  thenImage: MediaSource;
  nowImage: MediaSource;
  thenLabel?: string;
  nowLabel?: string;
  caption?: string;
  height?: number;
}

export function ThenNowSlider({
  thenImage,
  nowImage,
  thenLabel = 'THEN • 1900',
  nowLabel = 'NOW • TODAY',
  caption,
  height = 240,
}: ThenNowSliderProps) {
  const [containerWidth, setContainerWidth] = useState<number>(340);
  const [sliderX, setSliderX] = useState<number>(170);
  const dragStartX = useRef<number>(170);
  const currentX = useRef<number>(170);
  const widthRef = useRef<number>(340);

  const handleLayout = (e: LayoutChangeEvent) => {
    const measuredWidth = e.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== widthRef.current) {
      widthRef.current = measuredWidth;
      setContainerWidth(measuredWidth);
      const mid = measuredWidth * 0.5;
      currentX.current = mid;
      setSliderX(mid);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        dragStartX.current = currentX.current;
      },
      onPanResponderMove: (_, gestureState) => {
        const minX = 16;
        const maxX = Math.max(minX + 1, widthRef.current - 16);
        const nextX = Math.min(
          maxX,
          Math.max(minX, dragStartX.current + gestureState.dx)
        );
        currentX.current = nextX;
        setSliderX(nextX);
      },
    })
  ).current;

  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.card, { height }]}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
      >
        {/* Base Layer: NOW (Modern Day) */}
        <Image
          source={resolveImageSource(nowImage)}
          style={[styles.fullImage, { width: containerWidth, height }]}
          resizeMode="cover"
        />

        {/* Clipped Overlay Layer: THEN (Archival Past) */}
        <View style={[styles.thenClip, { width: sliderX, height }]}>
          <Image
            source={resolveImageSource(thenImage)}
            style={[styles.fullImage, { width: containerWidth, height }]}
            resizeMode="cover"
          />
        </View>

        {/* Top Corner Era Pills */}
        <View style={styles.thenPill}>
          <Text style={styles.thenPillText}>{thenLabel}</Text>
        </View>
        <View style={styles.nowPill}>
          <Text style={styles.nowPillText}>{nowLabel}</Text>
        </View>

        {/* Glowing Divider Line & Draggable Handle */}
        <View style={[styles.dividerLine, { left: sliderX - 1 }]}>
          <View style={styles.handleKnob}>
            <Text style={styles.handleArrows}>‹ ›</Text>
          </View>
        </View>

        {/* Bottom Drag Hint */}
        <View style={styles.hintBar}>
          <Text style={styles.hintText}>DRAG TO PEEL BACK TIME</Text>
        </View>
      </View>

      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 14,
  },
  card: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    position: 'relative',
  },
  fullImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  thenClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  thenPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.6)',
  },
  thenPillText: {
    color: '#FCD34D',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  nowPill: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.6)',
  },
  nowPillText: {
    color: '#7DD3FC',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  handleKnob: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleArrows: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: -2,
  },
  hintBar: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  hintText: {
    color: '#E2E8F0',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
  },
  caption: {
    marginTop: 8,
    fontSize: 12,
    lineHeight: 17,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
});