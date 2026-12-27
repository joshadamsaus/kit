import { Avatar, AvatarFallback } from "@joshadamsaus/ui/components/ui/avatar";
import { cn } from "@joshadamsaus/ui/lib/utils";

export interface AvatarGroupProps extends React.ComponentProps<"div"> {
  people: { name: string }[];
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Overlapping round initials avatars, e.g. a post's authors. Size the avatars with
// a className on the group, e.g. `*:data-[slot=avatar]:size-8`.
export function AvatarGroup({ people, className, ...props }: AvatarGroupProps) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "flex -space-x-2 *:data-[slot=avatar]:size-6 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className,
      )}
      {...props}
    >
      {people.map((person) => (
        <Avatar key={person.name} title={person.name}>
          <AvatarFallback className="bg-[#00a3ff] text-[0.6rem] font-semibold text-white">
            {initials(person.name)}
          </AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
