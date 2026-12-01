const snowflakes = [
  ['4%', '18s', '-11s', '13px', '-2vw'],
  ['10%', '22s', '-4s', '9px', '3vw'],
  ['17%', '16s', '-13s', '15px', '-4vw'],
  ['24%', '24s', '-7s', '10px', '2vw'],
  ['31%', '19s', '-16s', '12px', '-3vw'],
  ['39%', '23s', '-2s', '8px', '4vw'],
  ['47%', '17s', '-9s', '14px', '-2vw'],
  ['55%', '21s', '-14s', '9px', '3vw'],
  ['63%', '18s', '-5s', '12px', '-4vw'],
  ['71%', '25s', '-18s', '8px', '2vw'],
  ['79%', '16s', '-8s', '15px', '-3vw'],
  ['87%', '22s', '-12s', '10px', '4vw'],
  ['94%', '19s', '-3s', '13px', '-2vw'],
];

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {snowflakes.map(([left, duration, delay, size, drift], index) => (
        <span
          key={index}
          style={{
            '--snow-left': left,
            '--snow-duration': duration,
            '--snow-delay': delay,
            '--snow-size': size,
            '--snow-drift': drift,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
