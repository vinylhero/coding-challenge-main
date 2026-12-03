import {
  createTheme,
  type DefaultMantineColor,
  type MantineColorsTuple,
} from "@mantine/core";

const sepia: MantineColorsTuple = [
  "#FBF6EE",
  "#F3E8D6",
  "#E7D3B4",
  "#D7BC90",
  "#C4A06E",
  "#A98456",
  "#8C6840",
  "#6E4E30",
  "#513820",
  "#362414",
];

const ember: MantineColorsTuple = [
  "#FFF6EC",
  "#FFE6CC",
  "#FFD0A3",
  "#F7B572",
  "#F09945",
  "#E07A1F",
  "#C46210",
  "#A04C0C",
  "#7A390A",
  "#542706",
];

const bark: MantineColorsTuple = [
  "#F8F1EA",
  "#E7D5C6",
  "#D2B79F",
  "#B48B6A",
  "#8D6246",
  "#6C4632",
  "#543628",
  "#3F281C",
  "#2C1B12",
  "#1A0F0A",
];

type ExtendedColors = "sepia" | "ember" | "bark" | DefaultMantineColor;

declare module "@mantine/core" {
  export interface MantineThemeColorsOverride {
    colors: Record<ExtendedColors, MantineColorsTuple>;
  }
}

export const theme = createTheme({
  primaryColor: "ember",
  primaryShade: 5,
  autoContrast: true,
  white: "#FFFDF8",
  black: bark[8],
  colors: { sepia, ember, bark },
  fontFamily: "system-ui, sans-serif",
  headings: {
    fontFamily: 'Georgia, "Iowan Old Style", Palatino, "Palatino Linotype", serif',
    fontWeight: "600",
  },
  defaultRadius: "md",
  cursorType: "pointer",
  shadows: {
    sm: "0 10px 28px rgba(44, 27, 18, 0.08)",
  },
  components: {
    Container: {
      defaultProps: {
        size: 640,
        px: "xl",
      },
    },
    Card: {
      defaultProps: {
        withBorder: true,
        padding: "lg",
        radius: "md",
        shadow: "sm",
      },
      styles: {
        root: {
          backgroundColor: "var(--mantine-color-white)",
          borderColor: "var(--mantine-color-sepia-3)",
        },
      },
    },
  },
});
