"use client";

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

interface PorterForces {
  competitiveRivalry: number;
  supplierPower: number;
  buyerPower: number;
  threatOfSubstitution: number;
  threatOfNewEntry: number;
}

export function PorterForcesChart({ forces }: { forces: PorterForces }) {
  const data = [
    {
      name: "Competitive Rivalry",
      value: Math.min(forces.competitiveRivalry, 100),
    },
    {
      name: "Supplier Power",
      value: Math.min(forces.supplierPower, 100),
    },
    {
      name: "Buyer Power",
      value: Math.min(forces.buyerPower, 100),
    },
    {
      name: "Threat of Substitution",
      value: Math.min(forces.threatOfSubstitution, 100),
    },
    {
      name: "Threat of New Entry",
      value: Math.min(forces.threatOfNewEntry, 100),
    },
  ];

  const avgThreat =
    Object.values(forces).reduce((a, b) => a + b, 0) / Object.values(forces).length;

  const getThreatLevel = (avg: number) => {
    if (avg < 30) return "Low Threat - Favorable Industry Structure";
    if (avg < 50) return "Moderate Threat - Balanced Competition";
    if (avg < 70) return "High Threat - Intense Competition";
    return "Very High Threat - Challenging Environment";
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Industry Threat Level</h3>
        <p className="text-lg font-bold text-blue-600">{getThreatLevel(avgThreat)}</p>
        <p className="text-xs text-gray-500 mt-1">Average threat score: {avgThreat.toFixed(1)}/100</p>
      </div>

      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis
              dataKey="name"
              tick={{ fill: "#6b7280", fontSize: 11 }}
            />
            <PolarRadiusAxis angle={90} domain={[0, 100]} />
            <Radar
              name="Porter's 5 Forces"
              dataKey="value"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.6}
              isAnimationActive={true}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 font-medium">Competitive Rivalry</p>
          <p className="text-lg font-bold text-blue-600">
            {forces.competitiveRivalry.toFixed(0)}/100
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 font-medium">Supplier Power</p>
          <p className="text-lg font-bold text-purple-600">
            {forces.supplierPower.toFixed(0)}/100
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 font-medium">Buyer Power</p>
          <p className="text-lg font-bold text-green-600">
            {forces.buyerPower.toFixed(0)}/100
          </p>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 font-medium">Threat of Substitution</p>
          <p className="text-lg font-bold text-orange-600">
            {forces.threatOfSubstitution.toFixed(0)}/100
          </p>
        </div>
        <div className="bg-red-50 rounded-lg p-3 col-span-2">
          <p className="text-xs text-gray-600 font-medium">Threat of New Entry</p>
          <p className="text-lg font-bold text-red-600">
            {forces.threatOfNewEntry.toFixed(0)}/100
          </p>
        </div>
      </div>
    </div>
  );
}
