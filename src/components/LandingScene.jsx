import mascot from '../assets/landing-mascot.png';
import solid from '../assets/landing-solid.png';

export default function LandingScene() {
  return (
    <div className="landing-scene flex items-center justify-start">
      <img
        src={mascot}
        width={780}
        height={900}
        alt=""
        className="h-full w-[43%] object-contain"
        draggable={false}
      />
      <img
        src={solid}
        width={960}
        height={960}
        alt="Sólido de revolución con una arandela diferencial dorada"
        className="h-full w-[53%] object-contain"
        draggable={false}
      />
    </div>
  );
}
