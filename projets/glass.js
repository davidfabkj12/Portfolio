export function glass(T) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec3 vW, vN, vL; void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.);
      vW = position; vN = normalize(normalMatrix * normal);
      vL = normalize((modelMatrix * vec4(0, 1, 0, 0)).xyz);
      gl_Position = projectionMatrix * mv;
    }`,
    fragmentShader: `
      precision highp float; varying vec3 vW, vN, vL;
      float rings(float r){ float s=sin(r*120.+r*r*40.); return smoothstep(.5,.55,s)*.8+smoothstep(.6,.65,s)*.4; }
      void main() {
        vec3 N=normalize(vN), V=vec3(0.,0.,1.), L=normalize(vec3(-.55,.34,1.));
        float f=pow(1.-max(dot(N,V),0.),5.), rim=pow(max(dot(N,L),0.),55.);
        float r=length(vW.xz)/2.5, pupil=smoothstep(.85,.92,r);
        vec3 base=mix(vec3(.02,.01,.04),vec3(.005),pupil);
        float rg=rings(r); base+=vec3(.0,.03,.06)*rg*smoothstep(.22,.6,r);
        vec3 coat=mix(vec3(.05,.02,.12),vec3(.1,.04,.25),f)*smoothstep(.3,1.,r);
        vec3 col=base+coat*(.3+f*.7)+vec3(rim)*.9;
        gl_FragColor=vec4(col,.96);
        #include <colorspace_fragment>
      }`
  });
}
