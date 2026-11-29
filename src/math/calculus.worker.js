import { analyzeExpression } from './expressionTools';
import { computeVolume, computeRiemannSlices, isIntegrandLinear } from './calculusEngine';
import { resolveRange } from './integrationRange';
import { getPlotBounds, getRegionSamples, getCurveSamples } from './plotSamples';

const zeroFn = () => 0;

/** Cálculo (diferido) del volumen y del planteamiento paso a paso. */
async function computeIntegralData({ expression, useG, gExpression, aStr, bStr, axis, axisOffset }) {
  const fInfo = analyzeExpression(expression);
  const gInfo = useG ? analyzeExpression(gExpression) : null;
  const range = resolveRange(aStr, bStr);

  const problems = [];
  if (!fInfo.isValid) problems.push(`f(x): ${fInfo.error}`);
  if (useG && !gInfo.isValid) problems.push(`g(x): ${gInfo.error}`);
  if (!range.ok) problems.push(range.message);

  if (problems.length > 0) {
    return {
      steps: {
        method: axis === 'x' ? 'washers' : 'shells',
        title: 'Revisa los datos de entrada',
        axisLabel: `${axis === 'x' ? 'y' : 'x'} = ${axisOffset}`,
        general:
          axis === 'x'
            ? 'V = \\pi \\int_{a}^{b} \\left[ R(x)^{2} - r(x)^{2} \\right] dx'
            : 'V = 2\\pi \\int_{a}^{b} \\rho(x)\\, h(x)\\, dx',
        notes: problems,
      },
      fullVolume: 0,
      warning: null,
    };
  }

  const f = fInfo.fn;
  const g = useG ? gInfo.fn : zeroFn;
  const { fullVolume: simpsonVolume, invalidFraction } = computeVolume({
    f,
    g,
    a: range.a,
    b: range.b,
    axis,
    axisOffset,
  });

  const { buildIntegralSteps } = await import("./symbolicEngine");
  const steps = buildIntegralSteps({
    fInfo,
    gInfo,
    hasG: useG,
    aStr: range.aStr,
    bStr: range.bStr,
    a: range.a,
    b: range.b,
    axis,
    axisOffset,
    fullVolume: simpsonVolume,
  });

  const exactFullVolume = steps.exactNumeric ?? simpsonVolume;

  return {
    steps,
    fullVolume: exactFullVolume,
    isLinearIntegrand: isIntegrandLinear({ f, g, ...range, axis, axisOffset }),
    warning:
      invalidFraction > 0.001
        ? 'f(x) o g(x) no está definida en parte de [a, b]: esas zonas se omiten en el volumen.'
        : range.message || null,
  };
}

self.onmessage = async ({ data: { kind, config } }) => {
  try {
    let value;
    if (kind === 'integral') {
      value = await computeIntegralData(config);
    } else {
      const { a, b, axis, axisOffset, useG } = config;
      const f = analyzeExpression(config.expression).fn;
      const g = useG ? analyzeExpression(config.gExpression).fn : zeroFn;
      if (kind === 'slices') {
        value = computeRiemannSlices({ ...config, f, g });
      } else {
        const xBounds = getPlotBounds(a, b, axis, axisOffset);
        value = { xBounds, regionSamples: getRegionSamples(f, g, useG, a, b),
          curveSamples: getCurveSamples(f, g, useG, xBounds) };
      }
    }
    self.postMessage({ value });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
