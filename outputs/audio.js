class Capture extends AudioWorkletProcessor{
 constructor(){super();this.a=new Int16Array(800);this.i=0}
 process(inputs){const samples=inputs[0]?.[0];if(samples)for(const x of samples){this.a[this.i++]=Math.round(Math.min(1,Math.max(-1,x))*32767);if(this.i===800){this.port.postMessage(this.a);this.i=0}}return true}
}
registerProcessor('capture',Capture)
