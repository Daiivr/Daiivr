// An SVG image cannot read cursor events. Animate the card within its own viewport.
module.exports = function autoTilt(svg,delay){
  const [w,h]=svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  const cut=svg.indexOf('</title>')+8, top=svg.slice(0,cut),drawing=svg.slice(cut,svg.lastIndexOf('</svg>'));

  const anim=`<defs><linearGradient id="sheen"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="white" stop-opacity=".065"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><clipPath id="inset"><rect width="${w}" height="${h}" rx="12"/></clipPath></defs>
  <style>
  .reflection{opacity:0}
  @media (prefers-reduced-motion:no-preference){
   .plane{transform-origin:${w/2}px ${h/2}px;animation:tilt 11s ease-in-out -${delay}s infinite}
   .reflection{animation:light 11s ease-in-out -${delay}s infinite}
   @keyframes tilt{
    0%,100%{transform:perspective(${w*1.9}px) rotateX(3deg) rotateY(-5deg) skewY(.58deg) scale(.972)}
    50%{transform:perspective(${w*1.9}px) rotateX(-3deg) rotateY(5deg) skewY(-.58deg) scale(.972)}
   }
   @keyframes light{
    0%,100%{opacity:1;transform:translateX(${-w*.25}px)}
    50%{opacity:1;transform:translateX(${w*.68}px)}
   }
  }
  </style>
  <g class="plane">${drawing}
  <g clip-path="url(#inset)"><rect class="reflection" x="0" y="0" width="${w*.57}" height="${h}" fill="url(#sheen)"/></g>
  </g></svg>`;
  return top.replace(`viewBox="0 0 ${w} ${h}"`,`viewBox="0 -${w*.007} ${w} ${h+w*.014}"`).replace(`height="${h}"`,`height="${h+w*.014}"`)+anim;
};
