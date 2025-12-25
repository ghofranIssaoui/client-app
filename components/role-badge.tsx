interface RoleBadgeProps {
  role: "rsc" | "technician" | "customer-service" | "admin"
}

const roleConfig = {
  rsc: { label: "RSC", color: "bg-blue-100 text-blue-800" },
  technician: { label: "Technician", color: "bg-orange-100 text-orange-800" },
  "customer-service": { label: "Customer Service", color: "bg-green-100 text-green-800" },
  admin: { label: "Administrator", color: "bg-red-100 text-red-800" },
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const config = roleConfig[role]

  return <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${config.color}`}>{config.label}</span>
}
