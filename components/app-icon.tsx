import { MaterialIcons as BaseIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useSchoolColors } from "@/lib/school-theme";

type Props = ComponentProps<typeof BaseIcons>;

const GOLD_VALUES = new Set(["#F4D269", "#F2C94C", "#D4AF37"]);
const MUTED_VALUES = new Set(["#C8D5E5", "#C9D5E5", "#9FB3C8"]);

/** أيقونات Material بلون يتبع السمة: الذهبي والرمادي الفاتح يتحولان إلى ما يقابلهما بالوضع النهاري. */
function ThemedMaterialIcons({ color, ...rest }: Props) {
  const colors = useSchoolColors();
  let resolved = color;
  if (typeof color === "string") {
    const key = color.toUpperCase();
    if (GOLD_VALUES.has(key)) resolved = colors.gold;
    else if (MUTED_VALUES.has(key)) resolved = colors.muted;
  }
  return <BaseIcons color={resolved} {...rest} />;
}

export const MaterialIcons = Object.assign(ThemedMaterialIcons, { glyphMap: BaseIcons.glyphMap });
