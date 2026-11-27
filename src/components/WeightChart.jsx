import React, { useState, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Svg, {
  Line,
  Circle,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { Colors } from '../constants/theme';
import AppText from './AppText';

export default function WeightChart({
    selectedPoint, 
    setSelectedPoint,
    data = [],
    height = 220,
    lineColor = '#7254C7',
    showGrid = true,
}) {
    const [chartWidth, setChartWidth] = useState(0);

    useEffect(() => {
        setSelectedPoint(null);
    }, [data]);

    const paddingLeft = 30;
    const paddingRight = 15;
    const paddingTop = 15;
    const paddingBottom = 35;

    const plotWidth = chartWidth - paddingLeft - paddingRight;
    const plotHeight = height - paddingTop - paddingBottom;

    const weights = data
        .map(item => item.value)
        .filter(value => value != null && Number.isFinite(Number(value)))
        .map(Number);

    // Check for empty data only AFTER all hooks
    if (!data.length || weights.length === 0) {
        return (
            <View
                style={{
                    width: '100%',
                    height,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <AppText style={{ color: '#888' }}>
                    No weight records yet
                </AppText>
            </View>
        );
    }

    const minWeight = Math.floor(Math.min(...weights) - 1);
    const maxWeight = Math.ceil(Math.max(...weights) + 1);

    const range = maxWeight - minWeight;

    const points = data.map((item, index) => {
        if (item.value == null || !Number.isFinite(Number(item.value))) {
            return null;
        }

        const x = paddingLeft +
            (data.length === 1
                ? plotWidth / 2
                : (index / (data.length - 1)) * plotWidth);

        const y = paddingTop +
            ((maxWeight - Number(item.value)) / range) * plotHeight;

        return { x, y, index };
    });

    const formatDate = (date) => {
        return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <Pressable 
        onPress={() => setSelectedPoint(null)}
        style={{ width: '100%' }}
        onLayout={(event) => setChartWidth(event.nativeEvent.layout.width)}
        >
            
            <Svg
                width={chartWidth}
                height={height}
                viewBox={`0 0 ${chartWidth} ${height}`}
            >
                {/* Y-axis labels and horizontal grid */}
                {Array.from({ length: 5 }, (_, index) => {
                const value = maxWeight - (range / 4) * index;
                const y = paddingTop + (plotHeight / 4) * index;

                return (
                    <React.Fragment key={index}>
                    {showGrid && (
                        <Line
                        x1={paddingLeft}
                        y1={y}
                        x2={chartWidth - paddingRight}
                        y2={y}
                        stroke="#E8E8E8"
                        strokeWidth={1}
                        />
                    )}

                    <SvgText
                        x={paddingLeft - 15}
                        y={y + 4}
                        fontSize={11}
                        fill="#888"
                        textAnchor="end"
                    >
                        {value.toFixed(0)}
                    </SvgText>
                    </React.Fragment>
                );
                })}

                {/* Weight line */}
                {points.map((point, index) => {
                    if (!point) return null;

                    // Find the next valid point
                    const nextPoint = points
                        .slice(index + 1)
                        .find(p => p !== null);

                    if (!nextPoint) return null;

                    return (
                        <Line
                            key={`line-${index}`}
                            x1={point.x}
                            y1={point.y}
                            x2={nextPoint.x}
                            y2={nextPoint.y}
                            stroke={lineColor}
                            strokeWidth={2.5}
                            strokeLinecap="round"
                        />
                    );
                })}

                {/* Data points */}
                {points.map((point, index) => {
                    if (!point) return null;

                    const isSelected = selectedPoint?.index === index;

                    return (
                        <React.Fragment key={`point-${index}`}>
                            <Circle
                                cx={point.x}
                                cy={point.y}
                                r={isSelected ? 7 : 4}
                                fill={isSelected ? Colors.secondary : lineColor}
                                onPress={(e) => {e.stopPropagation; setSelectedPoint({
                                    index,
                                    weight: data[index].value,
                                    date: data[index].label,
                                    x: point.x,
                                    y: point.y,
                                })}}
                            />

                            {/* Larger invisible touch target */}
                            <Circle
                                cx={point.x}
                                cy={point.y}
                                r={14}
                                fill="transparent"
                                onPress={() => setSelectedPoint({
                                    index,
                                    weight: data[index].value,
                                    date: data[index].label,
                                    x: point.x,
                                    y: point.y,
                                })}
                            />
                        </React.Fragment>
                    );
                })}

                {/* Selected point tooltip */}
                {selectedPoint && (() => {
                    const tooltipWidth = 76;
                    const tooltipHeight = 26;

                    const tooltipX = Math.min(
                        Math.max(selectedPoint.x - tooltipWidth / 2, 2),
                        chartWidth - tooltipWidth - 2
                    );

                    const tooltipY = Math.max(
                        selectedPoint.y - 40,
                        2
                    );

                    return (
                        <>
                            <Line
                                x1={selectedPoint.x}
                                y1={paddingTop}
                                x2={selectedPoint.x}
                                y2={height - paddingBottom}
                                stroke="#999"
                                strokeWidth={1}
                                strokeDasharray="4,4"
                            />

                            <Rect
                                x={tooltipX}
                                y={tooltipY}
                                width={tooltipWidth}
                                height={tooltipHeight}
                                rx={7}
                                ry={7}
                                fill={Colors.secondary}
                            />

                            <SvgText
                                x={tooltipX + tooltipWidth / 2}
                                y={tooltipY + 17}
                                fontSize={12}
                                fontWeight="bold"
                                fill="#FFFFFF"
                                textAnchor="middle"
                            >
                                {`${Number(selectedPoint.weight).toFixed(1)} kg`}
                            </SvgText>
                        </>
                    );
                })()}

                {/* Date labels */}
                {data.map((item, index) => {
                    const x = paddingLeft +
                        (data.length === 1
                        ? plotWidth / 2
                        : (index / (data.length - 1)) * plotWidth);

                    return (
                        <SvgText
                        key={index}
                        x={x}
                        y={height - 8}
                        fontSize={10}
                        fill="#888"
                        textAnchor={'middle'}
                        >
                        {formatDate(item.label)}
                        </SvgText>
                    );
                })}
            </Svg>
        </Pressable>
    );
}
