/**
 * Keep compare-panel spatial defaults from fitting the shared map view.
 * JSONForm replaces geometry without animation or user provenance during
 * hydration. EOxMap still fits it synchronously, so suppress just that fit
 * until EOxElements can request feature hydration without a viewport change.
 * @param {import("@eox/map").EOxMap} compareMap
 */
export function preserveCompareViewDuringHydration(compareMap) {
  const parse = compareMap.parseTextToFeature;
  compareMap.parseTextToFeature = (...args) => {
    const [, , target, replaceFeatures, animate, isUser] = args;
    if (
      target !== compareMap ||
      !replaceFeatures ||
      animate !== false ||
      isUser
    ) {
      return parse.apply(compareMap, args);
    }

    const view = compareMap.map.getView();
    const ownFit = Object.getOwnPropertyDescriptor(view, "fit");
    view.fit = () => {};
    try {
      return parse.apply(compareMap, args);
    } finally {
      if (ownFit) Object.defineProperty(view, "fit", ownFit);
      else Reflect.deleteProperty(view, "fit");
    }
  };
}
