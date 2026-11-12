export type ActivityContext = "primary" | "compare";

export interface ActivityObject {
  [key: string]: ActivityValue;
}

export type ActivityValue =
  null | boolean | number | string | ActivityValue[] | ActivityObject;
