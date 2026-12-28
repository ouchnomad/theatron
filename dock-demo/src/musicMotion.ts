// Normalized samples from the user's screen recording, in presentation order.
// Each row is [time, player vertical displacement, player narrowing, tab contraction].
// Vertical position follows the play glyph. Width and tab bounds are estimates
// from the glass contours. Only the vertical track retains the spring overshoot.
const closing = [
  [0,0,0,0], [.08,.01,.04,.02], [.16,.02,.1,.05], [.24,.05,.22,.29],
  [.28,.085,.34,.47], [.32,.115,.45,.60], [.36,.19,.56,.73],
  [.40,.30,.67,.82], [.44,.40,.76,.90], [.48,.51,.84,.95],
  [.52,.60,.90,.98], [.56,.68,.94,1], [.60,.77,.97,1],
  [.68,.89,1,1], [.76,.96,1,1], [.84,1.01,1,1], [.91,1.02,1,1], [1,1,1,1],
];
const opening = [
  [0,1,1,1], [.04,.98,1,.97], [.08,.88,.99,.91], [.12,.745,.97,.78],
  [.16,.585,.9,.61], [.20,.43,.80,.43], [.24,.30,.66,.28],
  [.28,.19,.52,.16], [.32,.106,.39,.08], [.36,.043,.28,.04],
  [.40,0,.20,.02], [.44,-.022,.12,0], [.52,-.043,.04,0],
  [.60,-.04,0,0], [.72,-.021,0,0], [.84,-.008,0,0], [1,0,0,0],
];

export function musicFrame(time:number, openingWeight=0) {
  function sample(track:number[][], t:number, axis:number) {
    const i = track.findIndex(row=>row[0]>=t);
    if(i<=0) return track[i===0 ? 0 : track.length-1][axis];
    const a=track[i-1], b=track[i];
    return a[axis]+(b[axis]-a[axis])*(t-a[0])/(b[0]-a[0]);
  }
  // Smooth the velocity changes between samples over about one frame.
  // Taper the window at both ends to preserve exact resting positions.
  const step = Math.min(.035, time/2, (1-time)/2);
  function smooth(track:number[][], t:number, axis:number) {
    return (sample(track,t-2*step,axis) + 4*sample(track,t-step,axis)
      + 6*sample(track,t,axis) + 4*sample(track,t+step,axis)
      + sample(track,t+2*step,axis))/16;
  }
  const value = (axis:number) => smooth(closing,time,axis)*(1-openingWeight)
    + smooth(opening,1-time,axis)*openingWeight;
  const closedY = smooth(closing,time,1);
  const openY = smooth(opening,1-time,1);
  const descent = 1-(1-Math.min(1,time/.84))**1.5;
  return {
    drop: closedY*(1-openingWeight)+openY*openingWeight,
    footerDrop: (descent+Math.max(0,closedY-1))*(1-openingWeight)+openY*openingWeight,
    squeeze:value(2), tabs:value(3),
  };
}
