import TheoryLayout from '../components/theory/TheoryLayout';
import '../components/theory/theory.css';

export default function TheoryView({ onSimulate }) {
  return <div className="theory-module h-full overflow-y-auto bg-[#F8FAFC] text-sm leading-relaxed text-slate-600">
    <TheoryLayout onSimulate={onSimulate}/>
  </div>;
}
