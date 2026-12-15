import { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { PlatformPressable } from "@react-navigation/elements";
import { useInteractionSettings } from "@/lib/interaction-settings-provider";

export function HapticTab(props: BottomTabBarButtonProps) {
  const { playTabInteraction } = useInteractionSettings();
  return (
    <PlatformPressable
      {...props}
      onPressIn={(ev) => {
        playTabInteraction();
        props.onPressIn?.(ev);
      }}
    />
  );
}
