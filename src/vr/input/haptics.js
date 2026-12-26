// What each contact feels like: [delay ms, strength 0..1, length ms]. k is the size of the hit, 0..1.
// One motor per controller, so the shapes have to differ in rhythm, not in pitch.
export const FEEL={
 slap:k=>[[0,.25+.75*k,14+22*k],[30,.3*k,22]],                        // palm meets leather: a crack and a small echo
 catch:k=>[[0,.5+.5*k,34],[44,.22,18]],                               // thud, then it settles in the hand
 seams:k=>{const g=22-9*k;return[[0,.22+.18*k,7],[g,.3+.2*k,7],[g*2,.2+.14*k,7],[g*2.8,.1+.08*k,6]]}, // ribs rolling off the fingertips, faster with more spin
 rim:k=>[[0,1,28],[42,.7*k+.2,22],[80,.5*k+.1,20],[114,.3*k+.05,18],[146,.18*k,16]],                  // iron rattling and dying away
 strip:()=>[[0,1,22],[34,.12,10],[58,1,44]],                          // two hard snaps
 block:k=>[[0,1,42+30*k]],                                            // one flat, long stop
 body:k=>[[0,.25+.45*k,75]],                                          // dull shove
 tick:()=>[[0,.18,8]],
};
