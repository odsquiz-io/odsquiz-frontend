import type { CSSProperties } from "react";
import { findGoal, goalAccent, type OdsGoal } from "@/lib/ods";

export const formatPoints = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format;

export function goalFor(odsNumber: number): OdsGoal {
  return (
    findGoal(odsNumber) ?? {
      number: odsNumber,
      name: "Objetivo não identificado",
      statement: "",
      color: "var(--color-app-foreground)",
      textColor: "var(--color-app-background)",
    }
  );
}

export function goalColors(goal: OdsGoal) {
  return {
    "--ods": goal.color,
    "--ods-text": goal.textColor,
    "--ods-edge": goalAccent(goal),
  } as CSSProperties;
}

export const neutralColors = {
  "--ods": "var(--color-app-foreground)",
  "--ods-text": "var(--color-app-background)",
  "--ods-edge": "var(--color-app-foreground)",
} as CSSProperties;
