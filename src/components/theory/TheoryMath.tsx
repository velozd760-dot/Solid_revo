import { memo, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const TheoryMath = memo(function TheoryMath({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(tex, {
    displayMode: block, throwOnError: false, output: 'htmlAndMathml',
  }), [tex, block]);

  return block
    ? <div className='theory-equation' translate='no' dangerouslySetInnerHTML={{ __html: html }} />
    : <span className='theory-inline-math' translate='no' dangerouslySetInnerHTML={{ __html: html }} />;
});

export default TheoryMath;
