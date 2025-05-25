"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Clock,
  Calendar,
  FileText,
  Mic,
  Brain,
  Sparkles,
  Zap,
  BarChart3,
  LineChart,
  PieChart,
  TrendingUp,
} from "lucide-react";
import { cn } from "~/lib/utils";

// Mock data for charts and statistics
const mockNotesOverTime = [
  { month: "Jan", value: 5 },
  { month: "Feb", value: 8 },
  { month: "Mar", value: 12 },
  { month: "Apr", value: 10 },
  { month: "May", value: 15 },
  { month: "Jun", value: 18 },
  { month: "Jul", value: 22 },
  { month: "Aug", value: 25 },
  { month: "Sep", value: 30 },
  { month: "Oct", value: 28 },
  { month: "Nov", value: 32 },
  { month: "Dec", value: 35 },
];

const mockActionUsage = [
  { name: "Summarize", value: 40 },
  { name: "Extract Tasks", value: 25 },
  { name: "Key Points", value: 20 },
  { name: "Other", value: 15 },
];

const mockNoteLengths = [
  { name: "<1 min", value: 12 },
  { name: "1-3 min", value: 25 },
  { name: "3-5 min", value: 18 },
  { name: "5+ min", value: 8 },
];

const mockWeeklyActivity = [
  { month: "Mon", value: 12 },
  { month: "Tue", value: 8 },
  { month: "Wed", value: 10 },
  { month: "Thu", value: 6 },
  { month: "Fri", value: 9 },
  { month: "Sat", value: 3 },
  { month: "Sun", value: 2 },
];

const mockTimeOfDay = [
  { name: "Morning", value: 35 },
  { name: "Afternoon", value: 40 },
  { name: "Evening", value: 20 },
  { name: "Night", value: 5 },
];

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  trend: number;
  icon: React.ReactNode;
}

const StatCard = ({
  title,
  value,
  description,
  trend,
  icon,
}: StatCardProps) => {
  const isPositive = trend > 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-4 w-4 text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center space-x-2">
          <span
            className={cn(
              "flex items-center text-xs",
              isPositive ? "text-green-500" : "text-red-500"
            )}
          >
            {isPositive ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
            {Math.abs(trend)}%
          </span>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
};

interface ChartCardProps {
  title: string;
  description: string;
  chart: React.ReactNode;
  footer?: React.ReactNode;
}

const ChartCard = ({ title, description, chart, footer }: ChartCardProps) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="col-span-3">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-full hover:bg-accent transition-colors"
            aria-expanded={expanded}
            aria-label={expanded ? "Collapse chart" : "Expand chart"}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "transition-all duration-300 overflow-hidden",
            expanded ? "max-h-[500px]" : "max-h-[200px]"
          )}
        >
          {chart}
        </div>
      </CardContent>
      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
};

// Simple chart visualizations using div elements
const SimpleBarChart = ({
  data,
}: {
  data: { month: string; value: number }[];
  x;
}) => {
  const maxValue = Math.max(...data.map((item) => item.value));

  return (
    <div className="w-[25vw] h-full">
      <div className="flex items-end justify-between h-[180px] gap-1">
        {data.map((item, index) => {
          const height = (item.value / maxValue) * 100;
          return (
            <div key={index} className="flex flex-col items-center group">
              <div
                className="w-8 bg-primary/80 hover:bg-primary rounded-t transition-all duration-200"
                style={{ height: `${height}%` }}
              ></div>
              <span className="text-xs mt-2 text-muted-foreground">
                {item.month}
              </span>
              <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs rounded px-2 py-1">
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SimpleLineChart = ({
  data,
}: {
  data: { month: string; value: number }[];
}) => {
  const maxValue = Math.max(...data.map((item) => item.value));
  const points = data
    .map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - (item.value / maxValue) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="w-full h-[180px] relative">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <polyline
          points={points}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between">
        {data.map((item, index) => (
          <span key={index} className="text-xs text-muted-foreground">
            {item.month}
          </span>
        ))}
      </div>
    </div>
  );
};

const SimplePieChart = ({
  data,
}: {
  data: { name: string; value: number }[];
}) => {
  const total = data.reduce((acc, item) => acc + item.value, 0);
  let cumulativePercent = 0;

  const colors = [
    "hsl(var(--primary))",
    "hsl(var(--primary) / 0.8)",
    "hsl(var(--primary) / 0.6)",
    "hsl(var(--primary) / 0.4)",
  ];

  return (
    <div className="flex items-center justify-center h-[180px]">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {data.map((item, index) => {
            const percent = (item.value / total) * 100;
            const startPercent = cumulativePercent;
            cumulativePercent += percent;

            const startAngle = (startPercent / 100) * 360;
            const endAngle = (cumulativePercent / 100) * 360;

            const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
            const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
            const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
            const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);

            const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

            const pathData = [
              `M 50 50`,
              `L ${x1} ${y1}`,
              `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`,
              `Z`,
            ].join(" ");

            return (
              <path
                key={index}
                d={pathData}
                fill={colors[index % colors.length]}
                stroke="white"
                strokeWidth="1"
              />
            );
          })}
        </svg>
      </div>
      <div className="ml-6 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <div
              className="w-3 h-3 mr-2 rounded-sm"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            <span className="text-sm">
              {item.name}: {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function DashboardStatistics() {
  return (
    <div className="space-y-4">
      {/* <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1> */}
      {/* <p className="text-muted-foreground">
        Track your note-taking activity and AI-powered insights.
      </p> */}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Notes"
              value="63"
              description="in your library"
              trend={15}
              icon={<FileText className="h-4 w-4" />}
            />
            <StatCard
              title="Recording Time"
              value="4h 12m"
              description="total duration"
              trend={8}
              icon={<Clock className="h-4 w-4" />}
            />
            <StatCard
              title="This Week"
              value="8"
              description="notes created"
              trend={12}
              icon={<Mic className="h-4 w-4" />}
            />
            <StatCard
              title="Average Length"
              value="4m 02s"
              description="per recording"
              trend={-3}
              icon={<BarChart3 className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <ChartCard
              title="Notes Created"
              description="Monthly note creation activity"
              chart={<SimpleBarChart data={mockNotesOverTime} />}
              footer={
                <div className="flex justify-between items-center w-full text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                    <span>Increasing trend</span>
                  </div>
                  <span>+32% year over year</span>
                </div>
              }
            />
            <ChartCard
              title="Note Lengths"
              description="Distribution by recording duration"
              chart={<SimplePieChart data={mockNoteLengths} />}
            />
          </div>
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="AI Actions Run"
              value="142"
              description="total actions"
              trend={23}
              icon={<Sparkles className="h-4 w-4" />}
            />
            <StatCard
              title="Most Used"
              value="Summarize"
              description="action type"
              trend={5}
              icon={<Brain className="h-4 w-4" />}
            />
            <StatCard
              title="AI Usage"
              value="+23%"
              description="vs. last month"
              trend={23}
              icon={<Zap className="h-4 w-4" />}
            />
            <StatCard
              title="Avg. Actions"
              value="2.3"
              description="per note"
              trend={8}
              icon={<BarChart3 className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <ChartCard
              title="AI Action Usage"
              description="Distribution of AI actions by type"
              chart={<SimplePieChart data={mockActionUsage} />}
              footer={
                <div className="flex justify-between items-center w-full text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                    <span>Most valuable: Summarize</span>
                  </div>
                  <span>Last updated: Today</span>
                </div>
              }
            />
            <ChartCard
              title="AI Action Trends"
              description="Monthly action usage"
              chart={<SimpleBarChart data={mockNotesOverTime} />}
            />
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Today"
              value="3"
              description="notes created"
              trend={50}
              icon={<Calendar className="h-4 w-4" />}
            />
            <StatCard
              title="Busiest Day"
              value="Monday"
              description="most recordings"
              trend={0}
              icon={<BarChart3 className="h-4 w-4" />}
            />
            <StatCard
              title="Avg. Per Day"
              value="1.8"
              description="notes created"
              trend={5}
              icon={<FileText className="h-4 w-4" />}
            />
            <StatCard
              title="Longest Note"
              value="12m 36s"
              description="recording duration"
              trend={0}
              icon={<Clock className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <ChartCard
              title="Weekly Activity"
              description="Notes created by day of week"
              chart={<SimpleBarChart data={mockWeeklyActivity} />}
            />
            <ChartCard
              title="Time of Day"
              description="When you create notes"
              chart={<SimplePieChart data={mockTimeOfDay} />}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
