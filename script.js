// Wait until the DOM is fully loaded
document.addEventListener("DOMContentLoaded", function() {

    // ====== WebGL Setup ======
    const canvas = document.getElementById("glcanvas");
    const gl = canvas.getContext("webgl");
    if (!gl) {
        alert("WebGL not supported");
        return;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.8, 0.8, 0.8, 1.0); // light gray background
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    // ====== Define Triangles ======
    // Negative Z-values: closer to camera is more negative
    const objects = [
        {vertices: [-0.5,-0.5,-0.2, 0.5,-0.5,-0.2, 0,0.5,-0.2], color:[1,0,0]}, // Red in front
        {vertices: [-0.3,-0.3,-0.5, 0.7,-0.3,-0.5, 0.2,0.7,-0.5], color:[0,0,1]} // Blue behind
    ];

    // Painter's Algorithm: sort by average Z from farthest to nearest
    objects.sort((a,b) => {
        const zA = (a.vertices[2] + a.vertices[5] + a.vertices[8]) / 3;
        const zB = (b.vertices[2] + b.vertices[5] + b.vertices[8]) / 3;
        return zB - zA; // farthest first
    });

    // ====== Shaders ======
    const vsSource = `
    attribute vec3 aVertexPosition;
    void main() {
        gl_Position = vec4(aVertexPosition,1.0);
    }`;

    const fsSource = `
    precision mediump float;
    uniform vec3 uColor;
    void main() {
        gl_FragColor = vec4(uColor,1.0);
    }`;

    function createShader(gl, type, source){
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader, gl.COMPILE_STATUS)){
            alert("Shader compile error: " + gl.getShaderInfoLog(shader));
            return null;
        }
        return shader;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fsSource);

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program, gl.LINK_STATUS)){
        alert("Program link error: " + gl.getProgramInfoLog(program));
        return;
    }
    gl.useProgram(program);

    // ====== Draw Triangles ======
    objects.forEach(obj=>{
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(obj.vertices), gl.STATIC_DRAW);

        const aVertexPosition = gl.getAttribLocation(program,"aVertexPosition");
        gl.enableVertexAttribArray(aVertexPosition);
        gl.vertexAttribPointer(aVertexPosition,3,gl.FLOAT,false,0,0);

        const uColor = gl.getUniformLocation(program,"uColor");
        gl.uniform3fv(uColor,obj.color);

        gl.drawArrays(gl.TRIANGLES,0,3);
    });

    console.log("Triangles drawn successfully!");

});

