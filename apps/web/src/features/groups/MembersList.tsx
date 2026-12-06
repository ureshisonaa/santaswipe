import { Avatar } from "@/components/Avatar";
import { Card } from "@/components/Card";
import type { GroupDetails } from "@/lib/api/contract";
import { plural } from "@/lib/format";

export function MembersList({ group }: { group: GroupDetails }) {
  const count = group.members.length;
  // isReady приходит только организатору и только до жеребьёвки имеет смысл.
  const showReadiness = group.isOrganizer && (group.state === "OPEN" || group.state === "DRAFT");

  return (
    <Card title={`${count} ${plural(count, ["участник", "участника", "участников"])}`}>
      <ul className="flex flex-col divide-y divide-stone-100">
        {group.members.map((member) => (
          <li key={member.userId} className="flex items-center gap-3 py-2">
            <Avatar preset={member.avatarPreset} size="sm" />
            <span className="flex-1 text-stone-900">
              {member.name}
              {member.isOrganizer && <span className="text-sm text-stone-500"> · организатор</span>}
            </span>
            {showReadiness && member.isReady !== undefined && (
              <span className={member.isReady ? "text-sm font-medium text-pine-700" : "text-sm text-stone-500"}>
                {member.isReady ? "✓ готов" : "не готов"}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
