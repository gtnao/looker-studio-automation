import {
  fontSizes,
  type heatmapAggregations,
  lineMapVertexLimits,
  mapLegendLines,
  type mapLegendPositions,
  type mapStyles,
  type mapTypes,
  opacities,
  type textAlignments,
} from "@/domain/chart/choices";
import type { GoogleMapOptions } from "@/domain/chart/google-map";
import {
  colorControl,
  numberControl,
  numberOrAutoSelectControl,
  numberSelectControl,
  radioControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  borderWeightControl,
  chartHeaderBindings,
  decimalPrecisionControl,
  fontFamilyControl,
  titleBindings,
} from "./style";

type Style = NonNullable<GoogleMapOptions["style"]>;

export const googleMapBindings: Bindings<GoogleMapOptions> = {
  setup: {
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    vectorGraphics: style("useVectorGraphics", switchControl()),
    mapType: style(
      "mapType",
      radioControl<(typeof mapTypes)[number]>({
        roadmap: "roadmap",
        satellite: "hybrid",
      }),
    ),
    mapStyle: style(
      "overallMapStyle",
      selectControl<(typeof mapStyles)[number]>({
        theme: "レポートのテーマ（シルバー）",
        silver: "シルバー",
        standard: "標準",
        dark: "ダーク",
      }),
    ),
    roads: densityBindings("Roads"),
    landmarks: densityBindings("Landmarks"),
    labels: densityBindings("Labels"),
    bubbles: {
      maxSize: style("maxPointSizeBubble", numberControl()),
      opacity: style("opacityBubble", opacityControl()),
      borderWeight: style("borderWeightBubble", borderWeightControl()),
    },
    areas: {
      opacity: style("opacityChoropleth", opacityControl()),
      borderWeight: style("borderWeightChoropleth", borderWeightControl()),
      borderColor: style("choroplethBorderColor", colorControl()),
    },
    heatmap: {
      aggregation: style(
        "heatmapAggregation",
        selectControl<(typeof heatmapAggregations)[number]>({
          sum: "合計",
          average: "平均",
        }),
      ),
      radius: style("maxPointSizeHeatmap", numberControl()),
      intensity: style("heatmapLogIntensity", numberControl()),
      colorScaleMin: style("colorDomainMin", numberControl()),
      colorScaleMax: style("colorDomainMax", numberControl()),
      maxColor: style("heatmapMaxColor", colorControl()),
      midColor: style("heatmapMidColor", colorControl()),
      minColor: style("heatmapMinColor", colorControl()),
    },
    lines: {
      maxVertices: style(
        "numberOfGeoVerticesLineMap",
        numberSelectControl(lineMapVertexLimits, (limit) =>
          limit.toLocaleString("en-US"),
        ),
      ),
      weight: style("maxPointSizeLineMap", numberControl()),
      opacity: style("opacityLineMap", opacityControl()),
      color: style("lineMapColor", colorControl()),
    },
    connections: {
      weight: style("connectionMapWeight", numberControl()),
      geodesic: style("useGreatCircle", switchControl()),
    },
    additionalLayer: {
      threeDimensional: style("show3dView", switchControl()),
      heightMultiplier: style("heightMultiplier", numberControl()),
      maxBarRadius: style("maxBarRadius", numberControl()),
      opacity: style("comboAdditionalLayerOpacity", opacityControl()),
      color: style("comboAdditionalLayerColor", colorControl()),
    },
    colors: {
      max: style("maxColor", colorControl()),
      mid: style("midColor", colorControl()),
      min: style("minColor", colorControl()),
      noData: style("datalessColor", colorControl()),
    },
    controls: {
      panAndZoom: style("allowPanAndZoom", switchControl()),
      zoom: style("showZoomControl", switchControl()),
      streetView: style("showStreetViewControl", switchControl()),
      fullScreen: style("showFullScreenControl", switchControl()),
      mapType: style("showMapTypeControl", switchControl()),
      scale: style("showScaleControl", switchControl()),
      tiltAndRotation: style("allowTiltAndRotation", switchControl()),
    },
    legends: {
      size: legendBindings("size"),
      color: legendBindings("color"),
      weight: legendBindings("weight"),
      thickness: legendBindings("thickness"),
      height: legendBindings("height"),
    },
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};

function densityBindings(thing: string): Bindings<NonNullable<Style["roads"]>> {
  return {
    show: style(`toggle${thing}Density`, switchControl()),
    density: style(
      `${thing.charAt(0).toLowerCase()}${thing.slice(1)}Density`,
      numberControl(),
    ),
  };
}

// The fields of a legend share their keys, with what the legend is of after
// each.
function legendBindings(
  of: keyof NonNullable<Style["legends"]>,
): Bindings<NonNullable<NonNullable<Style["legends"]>["size"]>> {
  return {
    position: style(
      `legendPosition${of}`,
      selectControl<(typeof mapLegendPositions)[number]>({
        none: "なし",
        bottom: "下揃え",
        top: "上揃え",
        left: "左",
        right: "右揃え",
      }),
    ),
    alignment: style(
      `legendAlignment${of}`,
      selectControl<(typeof textAlignments)[number]>({
        left: "左揃え",
        center: "中央揃え",
        right: "右揃え",
      }),
    ),
    maxLines: style(`legendMaxLines${of}`, numberSelectControl(mapLegendLines)),
    fontFamily: style(`legendFontFamily${of}`, fontFamilyControl()),
    fontSize: style(
      `legendFontSize${of}`,
      numberOrAutoSelectControl(fontSizes, (size) => `${size}px`, "自動"),
    ),
    fontColor: style(`legendColor${of}`, colorControl()),
    showTitle: style(`legendShowTitle${of}`, switchControl()),
    compactNumbers: style(`legendCompactNumbers${of}`, switchControl()),
    decimalPrecision: style(
      `legendDecimalPrecision${of}`,
      decimalPrecisionControl(),
    ),
  };
}

function opacityControl() {
  return numberSelectControl(opacities, (opacity) => `${opacity}%`);
}
