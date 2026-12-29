import { cn } from "cn";
import { useEffect, useState } from "react";

interface ToggleProps {
  label?: string;
  value?: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
  className?: string;
}

export const Toggle = ({
  label,
  value = false,
  disabled = false,
  onChange,
  className,
}: ToggleProps) => {
  const [isToggled, setIsToggled] = useState(value);

  const handleToggle = () => {
    const newValue = !isToggled;
    setIsToggled(newValue);
    onChange?.(newValue);
  };

  useEffect(() => {
    if (value !== isToggled) {
      setIsToggled(value);
    }
  }, [value]);

  return (
    <BaseToggle
      label={label}
      isToggled={isToggled}
      onClick={handleToggle}
      disabled={disabled}
      className={className}
    />
  );
};

interface BaseToggleProps {
  isToggled: boolean;
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function BaseToggle({
  isToggled,
  label,
  disabled,
  onClick,
  className,
}: BaseToggleProps) {
  return (
    <div
      className={cn(
        `flex items-center  ${disabled ? "opacity-50" : ""}`,
        className,
      )}
    >
      {label && <ToggleLabel label={label} />}
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`w-7 h-3.5 rounded-full px-1 py-0.75 transition-colors ${isToggled ? "bg-green-500" : "bg-gray-300"}`}
      >
        <span
          className={`block w-2 h-2 rounded-full bg-white transition-transform ${isToggled ? "translate-x-3" : ""}`}
        />
      </button>
    </div>
  );
}

export function ToggleLabel({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("mr-2 text-sm text-gray-400", className)}>{label}</span>
  );
}
