import React, { useMemo } from 'react';
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ContainerType, PaperBallPosition } from '../types';
import { CONTAINER_MAP } from '../data/containerConfig';
import { computePaperBallPositions } from '../utils/hexPacking';

interface JarSvgProps {
  containerType: ContainerType;
  ballCount: number;
  width: number;
  height: number;
}

export function JarSvg({ containerType, ballCount, width, height }: JarSvgProps) {
  const config = CONTAINER_MAP[containerType];

  const jarWidth = width * 0.7;
  const jarLeft = (width - jarWidth) / 2;
  const jarRight = jarLeft + jarWidth;
  const jarBottom = height - 20;
  const jarTop = jarBottom - 220;
  const neckWidth = jarWidth * 0.6;
  const neckLeft = (width - neckWidth) / 2;
  const neckRight = neckLeft + neckWidth;
  const neckHeight = 30;

  const bodyPath = [
    `M ${neckLeft} ${jarTop + neckHeight}`,
    `C ${neckLeft - 20} ${jarTop + neckHeight + 40}, ${jarLeft} ${jarTop + 80}, ${jarLeft} ${jarBottom - 30}`,
    `Q ${jarLeft} ${jarBottom} ${jarLeft + 20} ${jarBottom}`,
    `L ${jarRight - 20} ${jarBottom}`,
    `Q ${jarRight} ${jarBottom} ${jarRight} ${jarBottom - 30}`,
    `C ${jarRight} ${jarTop + 80}, ${neckRight + 20} ${jarTop + neckHeight + 40}, ${neckRight} ${jarTop + neckHeight}`,
    'Z',
  ].join(' ');

  const neckPath = [
    `M ${neckLeft} ${jarTop}`,
    `L ${neckRight} ${jarTop}`,
    `L ${neckRight} ${jarTop + neckHeight}`,
    `L ${neckLeft} ${jarTop + neckHeight}`,
    'Z',
  ].join(' ');

  const innerLeft = jarLeft + 8;
  const innerRight = jarRight - 8;
  const balls: PaperBallPosition[] = useMemo(
    () => computePaperBallPositions(ballCount, {
      jarLeft: innerLeft,
      jarRight: innerRight,
      jarBottom: jarBottom - 8,
      jarTop: jarTop + neckHeight + 5,
    }),
    [ballCount, innerLeft, innerRight, jarBottom, jarTop, neckHeight]
  );

  const gradId = `jarGrad_${containerType}`;

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={config.jarSecondaryColor} stopOpacity="1" />
          <Stop offset="0.4" stopColor={config.jarColor} stopOpacity="0.85" />
          <Stop offset="1" stopColor={config.jarSecondaryColor} stopOpacity="1" />
        </LinearGradient>
      </Defs>

      <Path d={bodyPath} fill={`url(#${gradId})`} stroke={config.jarSecondaryColor} strokeWidth={2} />

      {balls.map((b, i) => (
        <React.Fragment key={i}>
          <Circle cx={b.x} cy={b.y} r={b.radius} fill={b.color} opacity={0.95} />
          <Line
            x1={b.x - b.radius * 0.5} y1={b.y - 2}
            x2={b.x + b.radius * 0.4} y2={b.y + 3}
            stroke="#C8B89A" strokeWidth={0.8} opacity={0.6}
          />
          <Line
            x1={b.x - b.radius * 0.3} y1={b.y + 4}
            x2={b.x + b.radius * 0.5} y2={b.y - 1}
            stroke="#C8B89A" strokeWidth={0.8} opacity={0.6}
          />
        </React.Fragment>
      ))}

      <Path d={neckPath} fill={config.jarColor} stroke={config.jarSecondaryColor} strokeWidth={2} />
    </Svg>
  );
}
