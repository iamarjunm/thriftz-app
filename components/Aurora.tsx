import { GLView } from 'expo-gl';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

const VERTEX_SHADER = `
  precision highp float;
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform float uTime;
  uniform float uAmplitude;
  uniform vec3 uColorStops[3];
  uniform vec2 uResolution;
  uniform float uBlend;

  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    
    // Manual Lerp for Color Ramp
    vec3 rampColor;
    if (uv.x < 0.5) {
      rampColor = mix(uColorStops[0], uColorStops[1], uv.x * 2.0);
    } else {
      rampColor = mix(uColorStops[1], uColorStops[2], (uv.x - 0.5) * 2.0);
    }

    // Wider and smoother aurora strands
    float height = snoise(vec2(uv.x * 1.5 + uTime * 0.08, uTime * 0.2)) * 0.4 * uAmplitude;
    height = exp(height * 0.8); // Smoother exponential
    height = (uv.y * 2.0 - height + 0.15);
    float intensity = 0.7 * height;

    // Wider blend area for smoother transitions
    float midPoint = 0.25;
    float auroraAlpha = smoothstep(midPoint - uBlend * 0.8, midPoint + uBlend * 0.8, intensity);

    gl_FragColor = vec4(intensity * rampColor * auroraAlpha, auroraAlpha);
  }
`;

const hexToRgb = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
};

const Aurora = ({ 
  colorStops = ["#ed66ff", "#a4a3f0", "#5227FF"], 
  amplitude = 1.0, 
  speed = 1.4, 
  blend = 0.5 
}) => {
  const { width, height } = useWindowDimensions();
  const requestRef = useRef<number | undefined>();

  const onContextCreate = async (gl: any) => {
    // 1. Compile Shaders
    const vert = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vert, VERTEX_SHADER);
    gl.compileShader(vert);

    const frag = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(frag, FRAGMENT_SHADER);
    gl.compileShader(frag);

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.useProgram(program);

    // 2. Setup Geometry (Full-screen quad)
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    // 3. Get Uniform Locations
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uRes = gl.getUniformLocation(program, 'uResolution');
    const uAmp = gl.getUniformLocation(program, 'uAmplitude');
    const uBlendLoc = gl.getUniformLocation(program, 'uBlend');
    const uStops = gl.getUniformLocation(program, 'uColorStops');

    // Convert colors to flat array for uniform
    const flatColors = new Float32Array(colorStops.flatMap(hexToRgb));

    const render = (time: number) => {
      gl.uniform1f(uTime, time * 0.001 * speed);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uAmp, amplitude);
      gl.uniform1f(uBlendLoc, blend);
      gl.uniform3fv(uStops, flatColors);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.endFrameEXP();
      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default Aurora;
