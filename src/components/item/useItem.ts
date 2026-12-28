import type { ItemDefinition } from "../../types";
import { type ItemPosition, useSimpleItem } from "../simpleItem/useSimpleItem";

export type UseItemComputed = ItemPosition & {
  paddingStartPixels: number;
  paddingEndPixels: number;
};

export const useItem = ({
  span,
}: Pick<ItemDefinition, "span">): UseItemComputed => {
  const position = useSimpleItem({ span });

  return {
    ...position,
    paddingStartPixels: Math.max(0, -position.insetStartPixels),
    paddingEndPixels: Math.max(0, -position.insetEndPixels),
  };
};
