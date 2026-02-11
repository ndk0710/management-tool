'use client';

import { useRouter } from 'next/navigation';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { Project, FocusArea } from '@/types';

interface ProjectScatterChartProps {
  projects: Project[];
  showMedians: boolean;
}

interface ChartDataPoint {
  id: string;
  name: string;
  costScore: number;
  economicValue: number;
  focusArea?: FocusArea;
  isMedian?: boolean;
}

const FOCUS_AREA_COLORS: Record<FocusArea | 'none', string> = {
  C200: '#3B82F6', // blue
  D200: '#10B981', // green
  S900: '#F59E0B', // amber
  x0_standard_service: '#8B5CF6', // purple
  none: '#6B7280', // gray
};

const FOCUS_AREA_LABELS: Record<FocusArea | 'none', string> = {
  C200: 'C200',
  D200: 'D200',
  S900: 'S900',
  x0_standard_service: 'X0標準サービス',
  none: '未設定',
};

// Custom large diamond shape for median markers
interface DiamondProps {
  cx?: number;
  cy?: number;
  fill?: string;
}

function LargeDiamond({ cx = 0, cy = 0, fill }: DiamondProps) {
  const size = 12; // Larger size for median markers
  return (
    <polygon
      points={`${cx},${cy - size} ${cx + size},${cy} ${cx},${cy + size} ${cx - size},${cy}`}
      fill={fill}
      stroke={fill}
      strokeWidth={1}
    />
  );
}

function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDataPoint;
  }>;
}

// Focus areas order for consistent legend display
const FOCUS_AREA_ORDER: (FocusArea | 'none')[] = ['C200', 'D200', 'S900', 'x0_standard_service', 'none'];

// Custom two-row legend component
interface CustomLegendProps {
  dataByFocusArea: Record<FocusArea | 'none', ChartDataPoint[]>;
  medianDataByArea: Record<string, ChartDataPoint[]>;
  showMedians: boolean;
}

function CustomLegend({ dataByFocusArea, medianDataByArea, showMedians }: CustomLegendProps) {
  // Get focus areas that have data
  const activeAreas = FOCUS_AREA_ORDER.filter((area) => dataByFocusArea[area]?.length > 0);

  return (
    <div className="flex justify-center mb-4">
      <div className="flex flex-col items-start gap-2">
        {/* Row 1: Normal plots */}
        <div className="flex justify-start gap-6">
        {activeAreas.map((area) => (
          <div key={area} className="flex items-center gap-2 min-w-[120px]">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: FOCUS_AREA_COLORS[area] }}
            />
            <span className="text-sm text-gray-700">{FOCUS_AREA_LABELS[area]}</span>
          </div>
        ))}
      </div>
      {/* Row 2: Medians */}
      {showMedians && Object.keys(medianDataByArea).length > 0 && (
        <div className="flex justify-start gap-6">
          {activeAreas
            .filter((area) => area !== 'none' && medianDataByArea[area])
            .map((area) => (
              <div key={`median-${area}`} className="flex items-center gap-2 min-w-[120px]">
                <svg width="14" height="14" viewBox="0 0 14 14">
                  <polygon
                    points="7,0 14,7 7,14 0,7"
                    fill={FOCUS_AREA_COLORS[area]}
                  />
                </svg>
                <span className="text-sm text-gray-700">{FOCUS_AREA_LABELS[area]}_中央値</span>
              </div>
            ))}
        </div>
      )}
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    if (data.isMedian) {
      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
          <p className="font-medium text-gray-900">
            {FOCUS_AREA_LABELS[data.focusArea || 'none']} 中央値
          </p>
          <p className="text-sm text-gray-600">経済価値: {data.economicValue.toLocaleString()} 万円</p>
          <p className="text-sm text-gray-600">コスト: {data.costScore} 点</p>
        </div>
      );
    }
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <p className="font-medium text-gray-900">{data.name}</p>
        <p className="text-sm text-gray-600">経済価値: {data.economicValue.toLocaleString()} 万円</p>
        <p className="text-sm text-gray-600">コスト: {data.costScore} 点</p>
        {data.focusArea && (
          <p className="text-sm text-gray-600">
            重点領域: {FOCUS_AREA_LABELS[data.focusArea]}
          </p>
        )}
      </div>
    );
  }
  return null;
}

export function ProjectScatterChart({ projects, showMedians }: ProjectScatterChartProps) {
  const router = useRouter();

  // Transform projects to chart data
  const chartData: ChartDataPoint[] = projects.map((project) => ({
    id: project.id,
    name: project.name,
    costScore: project.costScore ?? 0,
    economicValue: project.economicValue ?? 0,
    focusArea: project.focusArea,
  }));

  // Group by focus area for coloring
  const dataByFocusArea = chartData.reduce(
    (acc, point) => {
      const key = point.focusArea || 'none';
      if (!acc[key]) acc[key] = [];
      acc[key].push(point);
      return acc;
    },
    {} as Record<FocusArea | 'none', ChartDataPoint[]>
  );

  // Calculate medians per focus area (as separate datasets for individual legend entries)
  const medianDataByArea: Record<string, ChartDataPoint[]> = {};
  if (showMedians) {
    const focusAreas: FocusArea[] = ['C200', 'D200', 'S900', 'x0_standard_service'];
    focusAreas.forEach((area) => {
      const areaProjects = dataByFocusArea[area] || [];
      if (areaProjects.length > 0) {
        const medianCost = calculateMedian(areaProjects.map((p) => p.costScore));
        const medianValue = calculateMedian(areaProjects.map((p) => p.economicValue));
        medianDataByArea[area] = [
          {
            id: `median-${area}`,
            name: `${FOCUS_AREA_LABELS[area]}_中央値`,
            costScore: medianCost,
            economicValue: medianValue,
            focusArea: area,
            isMedian: true,
          },
        ];
      }
    });
  }

  const handleClick = (data: ChartDataPoint) => {
    if (!data.isMedian) {
      router.push(`/projects/${data.id}`);
    }
  };

  return (
    <div>
      {/* Custom two-row legend */}
      <CustomLegend
        dataByFocusArea={dataByFocusArea}
        medianDataByArea={medianDataByArea}
        showMedians={showMedians}
      />
      <ResponsiveContainer width="100%" height={800}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="costScore"
            name="コスト"
            domain={[0, 6]}
            tickCount={7}
            label={{ value: 'コスト（点）', position: 'bottom', offset: 40 }}
          />
          <YAxis
            type="number"
            dataKey="economicValue"
            name="経済価値"
            label={{ value: '経済価値（万円/年）', angle: -90, position: 'insideLeft', offset: -40 }}
          />
          <Tooltip content={<CustomTooltip />} />

        {/* Reference lines for quadrants */}
        <ReferenceLine x={3} stroke="#E5E7EB" strokeDasharray="5 5" />

        {/* Scatter plots by focus area */}
        {Object.entries(dataByFocusArea).map(([area, data]) => (
          <Scatter
            key={area}
            name={FOCUS_AREA_LABELS[area as FocusArea | 'none']}
            data={data}
            fill={FOCUS_AREA_COLORS[area as FocusArea | 'none']}
            onClick={(e) => handleClick(e as unknown as ChartDataPoint)}
            cursor="pointer"
          />
        ))}

        {/* Median points - separate scatter for each focus area */}
        {showMedians &&
          Object.entries(medianDataByArea).map(([area, data]) => (
            <Scatter
              key={`median-${area}`}
              name={`${FOCUS_AREA_LABELS[area as FocusArea]}_中央値`}
              data={data}
              fill={FOCUS_AREA_COLORS[area as FocusArea]}
              shape={(props) => <LargeDiamond {...props} />}
              legendType="diamond"
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
