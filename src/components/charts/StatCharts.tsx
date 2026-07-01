"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#1FAE6E", "#D9A441", "#4A9FE0", "#E5484D", "#9BA8A5"];

const tooltipStyle = {
  background: "#182122",
  border: "1px solid #232D2F",
  borderRadius: 8,
  fontSize: 12,
  color: "#E9EEEC",
};

export function PositionDistributionChart({ data }: { data: { position: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#232D2F" vertical={false} />
        <XAxis dataKey="position" stroke="#5D6967" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#5D6967" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(31,174,110,0.08)" }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#1FAE6E" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SquadValuePieChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`£${v.toFixed(1)}m`, "Value"]} />
        <Legend wrapperStyle={{ fontSize: 12, color: "#9BA8A5" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ClubRepresentationChart({ data }: { data: { club: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#232D2F" horizontal={false} />
        <XAxis type="number" stroke="#5D6967" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="club"
          stroke="#5D6967"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={140}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(217,164,65,0.08)" }} />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#D9A441" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AverageRatingChart({ data }: { data: { position: string; avgRating: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#232D2F" vertical={false} />
        <XAxis dataKey="position" stroke="#5D6967" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 99]} stroke="#5D6967" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(74,159,224,0.08)" }} />
        <Bar dataKey="avgRating" radius={[6, 6, 0, 0]} fill="#4A9FE0" />
      </BarChart>
    </ResponsiveContainer>
  );
}
